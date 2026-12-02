export const printPrescriptionSheet = ({
  patientName,
  age,
  gender,
  phone,
  service,
  date,
  slot,
  appointmentId,
  messages = [],
  legacyText = '',
  legacyFiles = [],
}) => {
  const formattedDate = date
    ? new Date(date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

  const rxItems = [];
  if ((legacyText && legacyText.trim()) || (legacyFiles && legacyFiles.length > 0)) {
    rxItems.push({
      text: legacyText ? legacyText.trim() : '',
      files: legacyFiles || [],
      time: null,
    });
  }

  messages.forEach((m) => {
    const hasText = m.text && m.text.trim();
    const hasFiles = m.files && m.files.length > 0;
    if (hasText || hasFiles) {
      rxItems.push({
        text: hasText ? m.text.trim() : '',
        files: m.files || [],
        time: m.createdAt
          ? new Date(m.createdAt).toLocaleString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : null,
      });
    }
  });

  const rxHtml =
    rxItems.length > 0
      ? rxItems
          .map((item) => {
            const fileListHtml =
              item.files && item.files.length > 0
                ? `<div class="rx-files">Attached Document(s): ${item.files
                    .map((f) => escapeHtml(f.originalName || 'Attachment'))
                    .join(', ')}</div>`
                : '';
            return `
              <div class="rx-entry">
                ${item.text ? `<div class="rx-text">${escapeHtml(item.text)}</div>` : ''}
                ${fileListHtml}
                ${item.time ? `<div class="rx-time">Issued: ${escapeHtml(item.time)}</div>` : ''}
              </div>`;
          })
          .join('')
      : `<div class="rx-entry"><div class="rx-text">No written prescription notes recorded.</div></div>`;

  const printWindow = window.open('', '_blank', 'width=850,height=950');
  if (!printWindow) {
    alert('Please allow pop-ups in your browser to download or print the prescription PDF.');
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>HomeoEase_Prescription_${escapeHtml(patientName || 'Patient')}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 12mm;
          }
          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            font-family: 'Segoe UI', Arial, sans-serif;
            color: #1a1a1a;
            background: #ffffff;
            padding: 16px;
          }
          .sheet {
            max-width: 780px;
            margin: 0 auto;
            background: #ffffff;
            border: 1.5px solid #d4eddf;
            border-radius: 12px;
            padding: 32px 38px;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2.5px solid #1a6b4a;
            padding-bottom: 18px;
            margin-bottom: 22px;
          }
          .clinic-brand {
            display: flex;
            align-items: center;
            gap: 12px;
          }
          .logo-circle {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: #1a6b4a;
            color: #ffffff;
            font-size: 20px;
            font-weight: 800;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .clinic-name {
            font-size: 22px;
            font-weight: 800;
            color: #1a6b4a;
          }
          .clinic-sub {
            font-size: 12px;
            color: #555;
            margin-top: 2px;
          }
          .doctor-info {
            text-align: right;
          }
          .doctor-name {
            font-size: 16px;
            font-weight: 800;
            color: #1a1a1a;
          }
          .doctor-deg {
            font-size: 12px;
            font-weight: 600;
            color: #1a6b4a;
            margin-top: 2px;
          }
          .clinic-addr {
            font-size: 11px;
            color: #666;
            margin-top: 4px;
            line-height: 1.4;
          }
          .patient-box {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 12px;
            background: #f0faf5;
            border: 1px solid #d4eddf;
            border-radius: 10px;
            padding: 14px 18px;
            margin-bottom: 24px;
            font-size: 13px;
          }
          .field-label {
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            color: #1a6b4a;
            letter-spacing: 0.05em;
            margin-bottom: 2px;
          }
          .field-val {
            font-weight: 600;
            color: #1a1a1a;
          }
          .rx-header {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 14px;
          }
          .rx-symbol {
            font-size: 28px;
            font-weight: 800;
            font-family: Georgia, serif;
            color: #1a6b4a;
          }
          .rx-title {
            font-size: 14px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.06em;
            color: #444;
          }
          .rx-body {
            min-height: 280px;
            border: 1px solid #e5e7eb;
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 32px;
          }
          .rx-entry {
            padding-bottom: 14px;
            margin-bottom: 14px;
            border-bottom: 1px dashed #e5e7eb;
          }
          .rx-entry:last-child {
            border-bottom: none;
            margin-bottom: 0;
            padding-bottom: 0;
          }
          .rx-text {
            font-size: 14.5px;
            line-height: 1.75;
            white-space: pre-wrap;
            color: #111827;
          }
          .rx-files {
            font-size: 13px;
            font-weight: 600;
            color: #1a6b4a;
            margin-top: 6px;
          }
          .rx-time {
            font-size: 11px;
            color: #6b7280;
            margin-top: 6px;
          }
          .footer {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            padding-top: 18px;
            border-top: 1px solid #e5e7eb;
            font-size: 12px;
            color: #666;
          }
          .sig-box {
            text-align: right;
          }
          .sig-line {
            width: 180px;
            border-top: 1.5px solid #1a6b4a;
            margin-bottom: 6px;
            margin-left: auto;
          }
          .sig-name {
            font-weight: 700;
            color: #1a1a1a;
            font-size: 13px;
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="header">
            <div class="clinic-brand">
              <div class="logo-circle">H</div>
              <div>
                <div class="clinic-name">HomeoEase Clinic</div>
                <div class="clinic-sub">Classical Homeopathy & Holistic Care</div>
              </div>
            </div>
            <div class="doctor-info">
              <div class="doctor-name">Dr. Priyanka Singh</div>
              <div class="doctor-deg">BHMS, MD (Homeopathy)</div>
              <div class="clinic-addr">
                Chembur Camp, Mumbai - 400074<br/>
                Phone: +91 98765 43210
              </div>
            </div>
          </div>

          <div class="patient-box">
            <div>
              <div class="field-label">Patient Name</div>
              <div class="field-val">${escapeHtml(patientName || 'Patient')}</div>
            </div>
            <div>
              <div class="field-label">Age / Gender</div>
              <div class="field-val">${age ? `${escapeHtml(String(age))} yrs` : '—'}${gender ? ` / ${escapeHtml(gender)}` : ''}</div>
            </div>
            <div>
              <div class="field-label">Consultation Date</div>
              <div class="field-val">${escapeHtml(formattedDate)}${slot ? ` (${escapeHtml(slot)})` : ''}</div>
            </div>
            <div>
              <div class="field-label">Condition / Service</div>
              <div class="field-val">${escapeHtml(service || 'General Consultation')}</div>
            </div>
            <div>
              <div class="field-label">Phone</div>
              <div class="field-val">${escapeHtml(phone || '—')}</div>
            </div>
            <div>
              <div class="field-label">Reference ID</div>
              <div class="field-val">${appointmentId ? escapeHtml(String(appointmentId).slice(-8).toUpperCase()) : '—'}</div>
            </div>
          </div>

          <div class="rx-header">
            <span class="rx-symbol">℞</span>
            <span class="rx-title">Prescribed Medicines & Instructions</span>
          </div>

          <div class="rx-body">
            ${rxHtml}
          </div>

          <div class="footer">
            <div>
              <div>• Take medicines 30 minutes before or after food.</div>
              <div>• Avoid strong coffee, raw onion, or camphor near remedies.</div>
            </div>
            <div class="sig-box">
              <div class="sig-line"></div>
              <div class="sig-name">Dr. Priyanka Singh</div>
              <div>BHMS, MD (Homeopathy)</div>
            </div>
          </div>
        </div>

        <script>
          window.onload = function () {
            setTimeout(function () {
              window.print();
            }, 250);
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}