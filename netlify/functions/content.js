const { callSheets, config, publicData, reply } = require('../lib/gateway.cjs');

function unavailable(code) {
  return reply(503, {
    code,
    message: 'Website content is temporarily unavailable.'
  });
}

exports.handler = async event => {
  if (event.httpMethod !== 'GET') return reply(405, { message: 'Method not allowed.' }, { Allow: 'GET' });
  const settings = config();
  if (!settings) {
    console.error('[content] SHEETS_WEB_APP_URL or SHEETS_SHARED_SECRET is missing or invalid.');
    return unavailable('CONFIG_INVALID');
  }

  let upstream;
  try {
    upstream = await callSheets(settings, 'content');
  } catch (error) {
    console.error('[content] Apps Script request failed:', error?.name || 'Error');
    return unavailable('APPS_SCRIPT_REQUEST_FAILED');
  }

  if (!upstream?.ok) {
    console.error('[content] Apps Script rejected the request:', upstream?.code || 'invalid response');
    return unavailable(upstream?.code ? `APPS_SCRIPT_${String(upstream.code).toUpperCase()}` : 'APPS_SCRIPT_REJECTED');
  }

  try {
    const result = publicData(upstream);
    return reply(200, { code: 'OK', ...result }, { 'Cache-Control': 'public, max-age=30, s-maxage=60' });
  } catch {
    console.error('[content] Apps Script content response had an invalid shape.');
    return unavailable('APPS_SCRIPT_DATA_INVALID');
  }
};
