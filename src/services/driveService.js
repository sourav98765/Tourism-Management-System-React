const DRIVE_UPLOAD_ENDPOINT = "https://www.googleapis.com/upload/drive/v3/files";
const DRIVE_API_ENDPOINT = "https://www.googleapis.com/drive/v3/files";

async function parseDriveResponse(response, fallbackMessage) {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.message || fallbackMessage;
    throw new Error(message);
  }
  return payload;
}

export async function uploadBrochureToDrive({ file, accessToken }) {
  if (!file) throw new Error("Choose a brochure file.");
  if (!accessToken) throw new Error("Connect Google Drive before uploading.");

  const metadata = {
    name: `${Date.now()}-${file.name}`,
    description: "Tourism Management System package brochure",
    mimeType: file.type || "application/octet-stream"
  };

  const folderId = import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID;
  if (folderId) metadata.parents = [folderId];

  const form = new FormData();
  form.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
  form.append("file", file);

  const uploadResponse = await fetch(
    `${DRIVE_UPLOAD_ENDPOINT}?uploadType=multipart&fields=id,name,webViewLink,webContentLink`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
      body: form
    }
  );

  const uploaded = await parseDriveResponse(uploadResponse, "Google Drive upload failed.");

  const permissionResponse = await fetch(`${DRIVE_API_ENDPOINT}/${uploaded.id}/permissions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ role: "reader", type: "anyone" })
  });

  await parseDriveResponse(permissionResponse, "The file uploaded, but public sharing could not be enabled.");

  const fileResponse = await fetch(
    `${DRIVE_API_ENDPOINT}/${uploaded.id}?fields=id,name,webViewLink,webContentLink`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );

  return parseDriveResponse(fileResponse, "Could not read the uploaded file details.");
}
