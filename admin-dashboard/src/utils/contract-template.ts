import {
  escapeHtml,
  formatContractCurrency,
  numberToVietnameseWords,
  resolveContractContext,
  type ContractPropertyInput,
  type ContractSystemSettings,
} from './contract-context';

export {
  calculateLeaseMonths,
  escapeHtml,
  formatContractCurrency,
  formatContractDate,
  numberToVietnameseWords,
  resolveContractContext,
  type ContractPropertyInput,
  type ContractSystemSettings,
  type ResolvedContractContext,
} from './contract-context';

export function buildRentalContractHtml(
  property: ContractPropertyInput,
  settings: ContractSystemSettings = {},
): string {
  const ctx = resolveContractContext(property, settings);
  const serviceFeeLabel =
    ctx.serviceFeeValue > 0 ? `${formatContractCurrency(ctx.serviceFeeValue)} / tháng` : 'Miễn phí';
  const durationMonthsText = ctx.leaseMonths ? `${ctx.leaseMonths} tháng` : '...... tháng';
  const hasEndDate = ctx.leaseEndDateLabel && ctx.leaseEndDateLabel !== '..../..../20....';
  const durationSuffix = hasEndDate ? ` đến hết ngày ${escapeHtml(ctx.leaseEndDateLabel)}` : '';

  const notesHtml = ctx.rentalNotes
    ? `<p class="clause-line">Ghi chú bàn giao và thỏa thuận riêng: <strong>${escapeHtml(ctx.rentalNotes)}</strong></p>`
    : '';

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(ctx.contractTitle)} - ${escapeHtml(ctx.code)}</title>
  <style>
    @page {
      size: A4;
      margin: 20mm 15mm 20mm 30mm;
    }
    body {
      font-family: "Times New Roman", Times, serif;
      font-size: 13pt;
      line-height: 1.45;
      color: #0c0a09;
      margin: 0;
      padding: 20px 26px;
      background: #ffffff;
    }
    .header {
      text-align: center;
      margin-bottom: 12px;
    }
    .nation {
      font-size: 13pt;
      font-weight: 700;
      text-transform: uppercase;
      margin: 0;
    }
    .motto {
      font-size: 13pt;
      font-weight: 700;
      margin: 2px 0;
    }
    .ornament {
      font-size: 12pt;
      margin: 0 0 10px;
    }
    .title {
      font-size: 16pt;
      font-weight: 700;
      text-transform: uppercase;
      margin: 6px 0 4px;
    }
    .contract-no {
      font-size: 12pt;
      font-style: italic;
      color: #44403c;
      margin: 0 0 12px;
    }
    .party-block {
      margin-bottom: 10px;
    }
    .party-heading {
      font-size: 13pt;
      font-weight: 700;
      text-transform: uppercase;
      margin: 8px 0 4px;
    }
    .party-line {
      margin: 3px 0;
    }
    .intro-line {
      margin: 10px 0 8px;
    }
    .article-heading {
      font-size: 13pt;
      margin: 10px 0 4px;
    }
    .clause-line {
      margin: 3px 0;
      text-align: justify;
    }
    .sign-date {
      text-align: right;
      font-style: italic;
      margin: 16px 0 8px;
    }
    .signatures {
      width: 100%;
      border-collapse: collapse;
      margin-top: 6px;
      page-break-inside: avoid;
    }
    .signatures td {
      width: 50%;
      text-align: center;
      vertical-align: top;
      padding: 6px 12px 72px;
    }
    .sig-role {
      font-size: 14pt;
      font-weight: 700;
      text-transform: uppercase;
      margin-bottom: 3px;
    }
    .sig-note {
      font-size: 11.5pt;
      font-style: italic;
      color: #57534e;
    }
    @media print {
      body {
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <div class="header">
    <p class="nation">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
    <p class="motto">Độc lập - Tự do - Hạnh phúc</p>
    <p class="ornament">---oOo---</p>
    <h1 class="title">${escapeHtml(ctx.contractTitle)}</h1>
    <p class="contract-no">Số: ${escapeHtml(ctx.contractNo)}</p>
  </div>

  <div class="party-block">
    <p class="party-heading">BÊN A: BÊN CHO THUÊ</p>
    <p class="party-line"><strong>${escapeHtml(ctx.companyLegalName)}</strong></p>
    <p class="party-line">Mã số thuế: <strong>${escapeHtml(ctx.companyTaxCode)}</strong> cấp ngày ${escapeHtml(ctx.companyTaxIssueDate)} tại ${escapeHtml(ctx.companyTaxIssuePlace)}.</p>
    <p class="party-line">Địa chỉ: ${escapeHtml(ctx.landlordAddress)}.</p>
    <p class="party-line">Do Ông: <strong>${escapeHtml(ctx.landlordRepresentative)}</strong></p>
    <p class="party-line">CCCD số: <strong>${escapeHtml(ctx.landlordCitizenId)}</strong></p>
    <p class="party-line">Chức vụ: ${escapeHtml(ctx.landlordRole)}</p>
    <p class="party-line">Là người ký hợp đồng.</p>
  </div>

  <div class="party-block">
    <p class="party-heading">BÊN B: ${ctx.isCommercial ? 'BÊN THUÊ MẶT BẰNG' : 'BÊN THUÊ PHÒNG'}</p>
    <p class="party-line">Họ và tên: <strong>${escapeHtml(ctx.tenantName)}</strong></p>
    <p class="party-line">Năm sinh: <strong>${escapeHtml(ctx.tenantBirthYear)}</strong></p>
    <p class="party-line">CCCD: <strong>${escapeHtml(ctx.tenantCccd)}</strong> &nbsp;&nbsp;|&nbsp;&nbsp; Ngày cấp: <strong>${escapeHtml(ctx.tenantCccdDate)}</strong> &nbsp;&nbsp;|&nbsp;&nbsp; Nơi cấp: <strong>${escapeHtml(ctx.tenantCccdPlace)}</strong></p>
    <p class="party-line">Thường trú: <strong>${escapeHtml(ctx.tenantPermanentAddress)}</strong></p>
    <p class="party-line">Số điện thoại: <strong>${escapeHtml(ctx.tenantPhone)}</strong></p>
    <p class="party-line">Là người ký hợp đồng.</p>
  </div>

  <p class="intro-line">Hai bên cùng thỏa thuận và đồng ý với nội dung sau:</p>

  <p class="article-heading"><strong>Điều 1:</strong></p>
  <p class="clause-line">
    Bên A đồng ý cho Bên B thuê một ${escapeHtml(ctx.unitNoun)} số <strong>${escapeHtml(ctx.code)}</strong> (${escapeHtml(ctx.name)}, diện tích <strong>${escapeHtml(ctx.areaLabel)}</strong>) thuộc tòa nhà <strong>${escapeHtml(ctx.houseName)}</strong>, địa chỉ <strong>${escapeHtml(ctx.fullAddress)}</strong>.
  </p>
  <p class="clause-line">
    Thời hạn thuê là <strong>${escapeHtml(durationMonthsText)}</strong> kể từ ngày <strong>${escapeHtml(ctx.leaseStartDateLabel)}</strong>${durationSuffix}.
  </p>
  <p class="clause-line">
    Đơn giá điện: <strong>${escapeHtml(formatContractCurrency(ctx.elecRate))} / kWh</strong>; đơn giá nước: <strong>${escapeHtml(formatContractCurrency(ctx.waterRate))} / m³</strong>; phí dịch vụ: <strong>${escapeHtml(serviceFeeLabel)}</strong>. Chỉ số bàn giao ban đầu: Điện <strong>${escapeHtml(ctx.initialElecText)}</strong>, Nước <strong>${escapeHtml(ctx.initialWaterText)}</strong>.
  </p>

  <p class="article-heading"><strong>Điều 2:</strong></p>
  <p class="clause-line">
    Giá tiền thuê là <strong>${escapeHtml(formatContractCurrency(ctx.rentValue))}/tháng</strong> (Bằng chữ: <em>${escapeHtml(numberToVietnameseWords(ctx.rentValue))}</em>).
  </p>
  <p class="clause-line">
    Tiền thuê phòng Bên B thanh toán cho Bên A <strong>${escapeHtml(ctx.paymentWindowLabel)} Tây hàng tháng</strong> qua tài khoản <strong>${escapeHtml(ctx.accountName)}</strong>, số tài khoản <strong>${escapeHtml(ctx.accountNumber)}</strong> (${escapeHtml(ctx.bankName)}).
  </p>
  <p class="clause-line">
    Bên B đặt tiền thế chân trước <strong>${escapeHtml(formatContractCurrency(ctx.depositValue))}</strong> (Bằng chữ: <em>${escapeHtml(numberToVietnameseWords(ctx.depositValue))}</em>) cho Bên A. Tiền thế chân sẽ được trả lại đầy đủ cho Bên thuê khi hết hợp đồng thuê và Bên thuê phải báo trước cho Bên cho thuê là <strong>${ctx.noticeDays} ngày</strong>, đồng thời thanh toán đầy đủ tiền điện, nước, phí dịch vụ và các khoản khác liên quan.
  </p>

  <p class="article-heading"><strong>Điều 3:</strong> Trách nhiệm Bên A.</p>
  <p class="clause-line">Giao ${escapeHtml(ctx.unitNoun)}, trang thiết bị trong ${escapeHtml(ctx.unitNoun)} và trong khu vực cho Bên B đúng ngày ký hợp đồng.</p>
  <p class="clause-line">Hướng dẫn Bên B chấp hành đúng các quy định của địa phương, hoàn tất mọi thủ tục giấy tờ đăng ký tạm trú cho Bên B.</p>

  <p class="article-heading"><strong>Điều 4:</strong> Trách nhiệm Bên B.</p>
  <p class="clause-line">Trả tiền thuê hàng tháng theo hợp đồng.</p>
  <p class="clause-line">Sử dụng đúng mục đích ${escapeHtml(ctx.usagePurpose)}, chịu mọi trách nhiệm về vệ sinh ${escapeHtml(ctx.unitNoun)} và khu vực chung. Không gây ồn ào ảnh hưởng đến những người xung quanh trong khu nhà trọ.</p>
  <p class="clause-line">Đưa người lạ (không đăng ký) phải báo với quản lý để giải quyết.</p>
  <p class="clause-line">Không cất giấu, chứa chấp những đồ vật và chất cấm do pháp luật quy định trong ${escapeHtml(ctx.unitNoun)} cũng như trong khu nhà trọ.</p>
  <p class="clause-line">Đồ đạc, trang thiết bị trong nhà phải có trách nhiệm bảo quản cẩn thận, không làm hư hỏng, mất mát.</p>
  <p class="clause-line">Chịu trách nhiệm đền bù thiệt hại về những gì do mình gây ra trong quá trình thuê.</p>
  <p class="clause-line">Tuân thủ tất cả mọi nội quy của khu nhà trọ.</p>

  <p class="article-heading"><strong>Điều 5:</strong> Điều khoản chung.</p>
  <p class="clause-line">Bên A và Bên B thực hiện đúng các điều khoản ghi trong hợp đồng.</p>
  <p class="clause-line">Trường hợp có tranh chấp hoặc một bên vi phạm hợp đồng thì hai bên cùng nhau bàn bạc giải quyết, nếu không giải quyết được thì yêu cầu cơ quan có thẩm quyền giải quyết.</p>
  <p class="clause-line">Hợp đồng được lập thành <strong>02</strong> bản có giá trị ngang nhau, mỗi bên giữ <strong>01</strong> bản.</p>
  ${notesHtml}

  <p class="sign-date">TP. Hồ Chí Minh, ngày ${escapeHtml(ctx.signDay)} tháng ${escapeHtml(ctx.signMonth)} năm ${ctx.contractYear}</p>

  <table class="signatures">
    <tr>
      <td>
        <div class="sig-role">BÊN B</div>
        <div class="sig-note">(Ký và ghi rõ họ tên)</div>
      </td>
      <td>
        <div class="sig-role">BÊN A</div>
        <div class="sig-note">(Ký và ghi rõ họ tên)</div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Tạo Buffer file .docx OpenXML thật (nạp động thư viện docx để giảm kích thước bundle ban đầu).
 */
export async function buildRentalContractDocxBuffer(
  property: ContractPropertyInput,
  settings: ContractSystemSettings = {},
): Promise<Uint8Array> {
  const { buildRentalContractDocxBuffer: buildBuffer } = await import('./contract-docx');
  return buildBuffer(property, settings);
}

export function printRentalContract(
  property: ContractPropertyInput,
  settings: ContractSystemSettings = {},
): void {
  const html = buildRentalContractHtml(property, settings);
  const printWindow = window.open('', '_blank', 'width=900,height=720');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
    return;
  }

  // Fallback nếu trình duyệt chặn popup: in thông qua iframe ẩn
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (doc) {
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        iframe.remove();
      }, 1500);
    }, 250);
  }
}

export async function downloadRentalContractDoc(
  property: ContractPropertyInput,
  settings: ContractSystemSettings = {},
): Promise<void> {
  const { buildRentalContractDocxBlob } = await import('./contract-docx');
  const blob = await buildRentalContractDocxBlob(property, settings);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeCode = (property.code || 'Phong').replace(/[^a-zA-Z0-9_-]/g, '_');
  link.href = url;
  link.download = `Hop_Dong_Thue_${safeCode}.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
