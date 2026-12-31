/**
 * MBZUAI Hub counselling notification mailer.
 *
 * Deploy this Apps Script while signed into think42ailabs@gmail.com.
 * Store COUNSELLING_WEBHOOK_SECRET in Project Settings > Script Properties.
 * Deploy as a Web App: Execute as Me; Who has access: Anyone.
 */
function doPost(e) {
  try {
    var payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var expected = PropertiesService.getScriptProperties().getProperty('COUNSELLING_WEBHOOK_SECRET');
    if (!expected || payload.secret !== expected) {
      return ContentService.createTextOutput('UNAUTHORIZED');
    }

    var isReview = payload.submissionType === 'review';
    var subject = (isReview ? '[MBZUAI Hub] Application review request — ' : '[MBZUAI Hub] Counselling query — ') +
      (payload.applicantName || 'Applicant');

    var lines = [
      'New MBZUAI Hub counselling submission',
      '',
      'Type: ' + (isReview ? 'Application review' : 'Query'),
      'Submission ID: ' + (payload.requestId || ''),
      'Submitted: ' + (payload.submittedAt || ''),
      'Name: ' + (payload.applicantName || ''),
      'Google account email: ' + (payload.applicantEmail || ''),
      'Topic: ' + (payload.topic || ''),
      'Intended intake: ' + (payload.targetIntake || 'Not applicable'),
      '',
      'Question / additional context:',
      payload.message || 'Not provided',
      '',
      'Achievements:',
      payload.achievements || 'Not provided',
      '',
      'Extracurricular activities:',
      payload.extracurriculars || 'Not provided',
      '',
      'Statement of purpose:',
      payload.statementOfPurpose || 'Not provided',
      '',
      'Privacy: applicant consented to confidential review by the Think 42 counselling team and selected currently enrolled MBZUAI students where this is an application review.'
    ];

    var options = { to: 'think42ailabs@gmail.com', subject: subject, body: lines.join('\n'), name: 'MBZUAI Hub Counselling' };
    if (payload.attachment && payload.attachment.content) {
      var bytes = Utilities.base64Decode(payload.attachment.content);
      options.attachments = [Utilities.newBlob(bytes, payload.attachment.mimeType || 'application/octet-stream', payload.attachment.filename || 'applicant-cv')];
    }
    MailApp.sendEmail(options);
    return ContentService.createTextOutput('MAIL_SENT');
  } catch (err) {
    console.error('Counselling mailer failed: ' + err.message);
    return ContentService.createTextOutput('MAIL_FAILED');
  }
}
