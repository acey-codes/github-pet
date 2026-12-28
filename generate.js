const fs = require('fs');

async function run() {
  const query = `
    query($u: String!) {
      user(login: $u) {
        contributionsCollection {
          contributionCalendar {
            weeks {
              contributionDays {
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  const apiUrl = 'https://' + 'api.' + 'github.com' + '/graphql';
  const res = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + process.env.GITHUB_TOKEN,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      variables: { u: process.env.GITHUB_USERNAME },
    }),
  });

  const data = await res.json();
  const weeks = data?.data?.user?.contributionsCollection?.contributionCalendar?.weeks || [];
  const days = weeks.flatMap((w) => w.contributionDays).reverse();

  let streak = 0;
  const today = days[0]?.contributionCount > 0;
  for (let i = today ? 0 : 1; i < days.length; i++) {
    if (days[i].contributionCount > 0) streak++;
    else break;
  }

  const b64 = (f) => fs.readFileSync('public/' + f).toString('base64');
  const cat = b64(today ? 'awake_cat.png' : 'sleeping_cat.png');
  const fish = b64('fish.png');
  const ns = 'http://' + 'www.' + 'w3.org' + '/2000/svg';

  const svg = `<svg width="320" height="320" viewBox="0 0 320 320" xmlns="${ns}">
  <rect width="320" height="320" rx="16" fill="#0d1117"/>
  <image href="data:image/png;base64,${fish}" x="55" y="20" width="210" height="110"/>
  <text x="145" y="68" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="bold" text-anchor="middle">Commit Streak:</text>
  <text x="145" y="102" fill="#ffffff" font-family="sans-serif" font-size="28" font-weight="bold" text-anchor="middle">${streak} ${streak === 1 ? 'day' : 'days'}</text>
  <image href="data:image/png;base64,${cat}" x="45" y="140" width="230" height="160"/>
</svg>`;

  fs.writeFileSync('pet.svg', svg);
}

run();
