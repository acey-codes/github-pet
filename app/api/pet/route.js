import fs from 'fs';
import path from 'path';

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  const username = process.env.GITHUB_USERNAME;

  const query = `
    query($userName: String!) {
      user(login: $userName) {
        contributionsCollection {
          contributionCalendar {
            weeks {
              contributionDays {
                contributionCount
                date
              }
            }
          }
        }
      }
    }
  `;

 const apiUrl = 'https://' + 'api.' + 'github.com' + '/graphql';


  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables: { userName: username } }),
    cache: 'no-store',
  });

  const data = await response.json();
  const weeks = data?.data?.user?.contributionsCollection?.contributionCalendar?.weeks || [];
  const days = weeks.flatMap((week) => week.contributionDays).reverse();

  let streak = 0;
  let committedToday = false;

  if (days.length > 0) {
    if (days[0].contributionCount > 0) {
      committedToday = true;
    }
    const startIndex = committedToday ? 0 : 1;
    for (let i = startIndex; i < days.length; i++) {
      if (days[i].contributionCount > 0) {
        streak++;
      } else {
        break;
      }
    }
  }

  const toBase64 = (fileName) => {
    const filePath = path.join(process.cwd(), 'public', fileName);
    return fs.readFileSync(filePath).toString('base64');
  };

  const catImg = toBase64(committedToday ? 'awake_cat.png' : 'sleeping_cat.png');
  const fishImg = toBase64('fish.png');
  const svgNs = 'http://' + 'www.w3.org/2000/svg';

  const svg = `
    <svg width="320" height="320" viewBox="0 0 320 320" xmlns="${svgNs}">
      <rect width="320" height="320" rx="16" fill="#0d1117"/>
      <image href="data:image/png;base64,${fishImg}" x="55" y="20" width="210" height="110" />
      <text x="145" y="68" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="bold" text-anchor="middle">
        Commit Streak:
      </text>
      <text x="145" y="102" fill="#ffffff" font-family="sans-serif" font-size="28" font-weight="bold" text-anchor="middle">
        ${streak} ${streak === 1 ? 'day' : 'days'}
      </text>
      <image href="data:image/png;base64,${catImg}" x="45" y="140" width="230" height="160" />
    </svg>
  `;

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}
