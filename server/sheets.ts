// From blueprint: google-sheet
import { google } from "googleapis";

let connectionSettings: any;

async function getAccessToken() {
  if (
    connectionSettings &&
    connectionSettings.settings.expires_at &&
    new Date(connectionSettings.settings.expires_at).getTime() > Date.now()
  ) {
    return connectionSettings.settings.access_token;
  }

  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY
    ? "repl " + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
    ? "depl " + process.env.WEB_REPL_RENEWAL
    : null;

  if (!xReplitToken) {
    throw new Error("X_REPLIT_TOKEN not found for repl/depl");
  }

  connectionSettings = await fetch(
    "https://" +
      hostname +
      "/api/v2/connection?include_secrets=true&connector_names=google-sheet",
    {
      headers: {
        Accept: "application/json",
        X_REPLIT_TOKEN: xReplitToken,
      },
    }
  )
    .then((res) => res.json())
    .then((data) => data.items?.[0]);

  const accessToken =
    connectionSettings?.settings?.access_token ||
    connectionSettings.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error("Google Sheet not connected");
  }
  return accessToken;
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
// Always call this function again to get a fresh client.
async function getUncachableGoogleSheetClient() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken,
  });

  return google.sheets({ version: "v4", auth: oauth2Client });
}

export async function getAvailableLots(
  spreadsheetId: string,
  sheetName: string
): Promise<string> {
  try {
    const sheets = await getUncachableGoogleSheetClient();

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${sheetName}!A:Z`,
    });

    const rows = response.data.values;

    if (!rows || rows.length === 0) {
      return "Nenhum lote disponível no momento.";
    }

    const headers = rows[0];
    const dataRows = rows.slice(1);

    let lotsInfo = "LOTES DISPONÍVEIS:\n\n";

    dataRows.forEach((row, index) => {
      lotsInfo += `Lote ${index + 1}:\n`;
      headers.forEach((header, colIndex) => {
        if (row[colIndex]) {
          lotsInfo += `  ${header}: ${row[colIndex]}\n`;
        }
      });
      lotsInfo += "\n";
    });

    return lotsInfo;
  } catch (error) {
    console.error("Error fetching lots from Google Sheets:", error);
    return "Não foi possível consultar os lotes disponíveis no momento.";
  }
}

export async function testSheetsConnection(
  spreadsheetId: string,
  sheetName: string
): Promise<boolean> {
  try {
    await getAvailableLots(spreadsheetId, sheetName);
    return true;
  } catch (error) {
    console.error("Error testing sheets connection:", error);
    return false;
  }
}
