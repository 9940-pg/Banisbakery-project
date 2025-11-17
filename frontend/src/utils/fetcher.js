import {backendwpCMSUrl} from './backendUrl';
export const fetcher = (query) =>
  fetch(`${backendwpCMSUrl}/graphql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  })
    .then((res) => res.json())
    .then((json) => json.data);
