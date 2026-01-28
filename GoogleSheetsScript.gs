
/**
 * TRUE VISION SALES - GOOGLE SHEETS SYNC ENGINE
 * Instructions:
 * 1. Open a Google Sheet.
 * 2. Go to Extensions > Apps Script.
 * 3. Paste this code.
 * 4. Deploy > New Deployment > Web App.
 * 5. Set 'Execute as: Me' and 'Who has access: Anyone'.
 * 6. Copy the Web App URL and use it in the dashboard integrations tab.
 */

function doPost(e) {
  const requestData = JSON.parse(e.postData.contents);
  const type = requestData.type; // 'users', 'leads', or 'payments'
  const data = requestData.payload;
  
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(type);
  
  if (!sheet) {
    sheet = ss.insertSheet(type);
    if (type === 'users') {
      sheet.appendRow(['ID', 'Name', 'Email', 'Role', 'Status', 'Joined At']);
    } else if (type === 'leads') {
      sheet.appendRow(['ID', 'Name', 'Email', 'Mobile', 'Status', 'Referrer', 'Assigned To', 'Created At']);
    } else if (type === 'payments') {
      sheet.appendRow(['ID', 'User', 'Amount', 'Type', 'Status', 'Description', 'Date']);
    }
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, sheet.getLastColumn()).setFontWeight('bold').setBackground('#f3f4f6');
  }

  // Clear and rewrite or append? 
  // For sync purposes, we clear and rewrite the full list to keep it 1:1
  sheet.getRange(2, 1, sheet.getLastRow() > 1 ? sheet.getLastRow() : 1, sheet.getLastColumn()).clearContent();

  data.forEach(item => {
    if (type === 'users') {
      sheet.appendRow([item.id, item.name, item.email, item.role, item.agreementStatus, item.joinedAt]);
    } else if (type === 'leads') {
      sheet.appendRow([item.id, item.name, item.email, item.mobile, item.status, item.referrerId, item.assignedTo, item.createdAt]);
    } else if (type === 'payments') {
      sheet.appendRow([item.id, item.userId, item.amount, item.type, item.status, item.description, item.date]);
    }
  });

  return ContentService.createTextOutput(JSON.stringify({ status: 'success', synced: data.length }))
    .setMimeType(ContentService.MimeType.JSON);
}
