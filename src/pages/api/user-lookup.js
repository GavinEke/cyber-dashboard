export const prerender = false;

export const POST = async ({ request }) => {
  const body = await request.json();
  const { email } = body;
  const trimmedEmail = email?.trim();
  if (!trimmedEmail) {
    return new Response(JSON.stringify({ error: 'Email required' }), { status: 400 });
  }
  const tenantId = import.meta.env.MICROSOFT_TENANT_ID;
  const clientId = import.meta.env.MICROSOFT_CLIENT_ID;
  const clientSecret = import.meta.env.MICROSOFT_CLIENT_SECRET;
  if (!tenantId || !clientId || !clientSecret) {
    return new Response(JSON.stringify({ error: 'Microsoft credentials not set' }), { status: 500 });
  }
  try {
    // Get access token
    const tokenResponse = await fetch(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
        scope: 'https://graph.microsoft.com/.default'
      })
    });
    if (!tokenResponse.ok) throw new Error('Failed to get token');

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // Get user id
    const userResponse = await fetch(`https://graph.microsoft.com/v1.0/users?$filter=userPrincipalName eq '${trimmedEmail}'&$select=id,userPrincipalName,displayName,jobTitle`, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    if (!userResponse.ok) throw new Error('Failed to get user');

    const userData = await userResponse.json();
    if (!userData.value || userData.value.length === 0) {
      return new Response(JSON.stringify({ error: 'User not found' }), { status: 404 });
    }

    const user = userData.value[0];

    // Get auth methods
    const authResponse = await fetch(`https://graph.microsoft.com/v1.0/users/${user.id}/authentication/methods`, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });

    let mfaMethods = [];
    let mfaEnabled = false;
    let authData = null;
    if (authResponse.ok) {
      authData = await authResponse.json();
      // Get MFA methods
      const mfaTypes = ['phoneAuthenticationMethod', 'softwareOathAuthenticationMethod', 'hardwareOathAuthenticationMethod', 'microsoftAuthenticatorAuthenticationMethod', 'fido2AuthenticationMethod', 'temporaryAccessPassAuthenticationMethod'];
      mfaMethods = authData.value
        .filter((method) => mfaTypes.includes(method['@odata.type'].split('.').pop()))
        .map((method) => method['@odata.type'].split('.').pop().replace('AuthenticationMethod', ''));
      mfaEnabled = mfaMethods.length > 0;
    }

    // Get latest sign-ins
    const signInResponse = await fetch(`https://graph.microsoft.com/v1.0/auditLogs/signIns?$filter=userPrincipalName eq '${trimmedEmail}'&$orderby=createdDateTime desc&$top=5`, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });

    let signIns = [];
    let signInData = null;
    if (signInResponse.ok) {
      signInData = await signInResponse.json();
      signIns = signInData.value || [];
    }

     return new Response(JSON.stringify({
       userPrincipalName: user.userPrincipalName,
       displayName: user.displayName,
       jobTitle: user.jobTitle,
       mfaEnabled,
       methods: authData ? authData.value : [],
       signIns: signIns.map((s) => ({
         createdDateTime: s.createdDateTime,
         ipAddress: s.ipAddress,
         location: s.location?.city || 'Unknown',
         appDisplayName: s.appDisplayName,
         status: s.status?.errorCode === 0 ? 'Success' : 'Failed'
       }))
     }));
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: 'Failed to fetch data' }), { status: 500 });
  }
};