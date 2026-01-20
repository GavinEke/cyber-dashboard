export async function getSecureScore(tenantId: string, clientId: string, clientSecret: string) {
  let currentScore = 0;
  let maxScore = 0;
  let changeText = '';
  let isLoading = true;

  if (tenantId && clientId && clientSecret) {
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
      if (tokenResponse.ok) {
        const tokenData = await tokenResponse.json();
        const accessToken = tokenData.access_token;

        // Fetch secure scores
        const response = await fetch('https://graph.microsoft.com/v1.0/security/secureScores', {
          headers: { 'Authorization': `Bearer ${accessToken}`, 'Accept': 'application/json' }
        });
        if (response.ok) {
          const data = await response.json();
          if (data && data.value && data.value.length > 0) {
            const scores = (data.value as any[]).sort((a: any, b: any) => new Date(b.createdDateTime) - new Date(a.createdDateTime));
            const latestScore = scores[0];
            currentScore = latestScore.currentScore;
            maxScore = latestScore.maxScore;

            // Find score from 30 days ago
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const pastScore = scores.find((score: any) => new Date(score.createdDateTime) < thirtyDaysAgo);
            const pastScoreValue = pastScore ? pastScore.currentScore : currentScore;
            const change = currentScore - pastScoreValue;
            changeText = change >= 0 ? `+${change}` : change.toString();

            isLoading = false;
          } else {
            isLoading = false;
          }
        } else {
          isLoading = false;
        }
      } else {
        isLoading = false;
      }
    } catch (error) {
      console.error('Failed to fetch Microsoft Secure Score:', error);
      isLoading = false;
    }
  } else {
    isLoading = false;
  }

  return { currentScore, maxScore, changeText, isLoading };
}