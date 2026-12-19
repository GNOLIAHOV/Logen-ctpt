import {
  AlignmentType,
  BorderStyle,
  convertMillimetersToTwip,
  Document,
  Footer,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

import {
  formatContractCurrency,
  numberToVietnameseWords,
  resolveContractContext,
  type ContractPropertyInput,
  type ContractSystemSettings,
} from './contract-context';

// Khổ giấy A4 chuẩn thể thức văn bản Việt Nam (Nghị định 30/2020/NĐ-CP)
// Rộng 210mm x Cao 297mm | Lề Trái 30mm, Phải 15mm, Trên 20mm, Dưới 20mm
const A4_WIDTH_TWIP = convertMillimetersToTwip(210);
const A4_HEIGHT_TWIP = convertMillimetersToTwip(297);
const MARGIN_TOP_TWIP = convertMillimetersToTwip(20);
const MARGIN_BOTTOM_TWIP = convertMillimetersToTwip(20);
const MARGIN_LEFT_TWIP = convertMillimetersToTwip(30);
const MARGIN_RIGHT_TWIP = convertMillimetersToTwip(15);
const CONTENT_WIDTH_TWIP = A4_WIDTH_TWIP - MARGIN_LEFT_TWIP - MARGIN_RIGHT_TWIP; // 165mm

const FONT_NAME = 'Times New Roman';
const BODY_SIZE_HP = 26; // 13pt
const TITLE_SIZE_HP = 32; // 16pt
const SIGN_SIZE_HP = 28; // 14pt
const SMALL_SIZE_HP = 24; // 12pt
const LINE_SPACING_TWIP = 288; // 1.2x

interface RunOptions {
  size?: number;
  bold?: boolean;
  italics?: boolean;
  color?: string;
}

function docRun(text: string, opts: RunOptions = {}): TextRun {
  return new TextRun({
    text,
    font: FONT_NAME,
    size: opts.size ?? BODY_SIZE_HP,
    bold: opts.bold,
    italics: opts.italics,
    color: opts.color ?? '0C0A09',
  });
}

interface ParaOptions {
  alignment?: (typeof AlignmentType)[keyof typeof AlignmentType];
  before?: number;
  after?: number;
  keepNext?: boolean;
}

function docPara(children: TextRun[] | string, opts: ParaOptions = {}): Paragraph {
  const runs = typeof children === 'string' ? [docRun(children)] : children;
  return new Paragraph({
    children: runs,
    alignment: opts.alignment ?? AlignmentType.JUSTIFIED,
    keepNext: opts.keepNext,
    spacing: {
      before: opts.before ?? 0,
      after: opts.after ?? 60,
      line: LINE_SPACING_TWIP,
    },
  });
}

function docArticleHeading(articleLabel: string, subtitle = ''): Paragraph {
  const runs: TextRun[] = [docRun(articleLabel, { bold: true })];
  if (subtitle) {
    runs.push(docRun(` ${subtitle}`));
  }
  return docPara(runs, {
    alignment: AlignmentType.LEFT,
    before: 120,
    after: 40,
    keepNext: true,
  });
}

function createSignatureTable(): Table {
  const halfWidth = Math.floor(CONTENT_WIDTH_TWIP / 2);
  const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const invisibleBorders = {
    top: noBorder,
    bottom: noBorder,
    left: noBorder,
    right: noBorder,
  };

  const makeSigCell = (role: string, width: number) =>
    new TableCell({
      width: { size: width, type: WidthType.DXA },
      borders: invisibleBorders,
      margins: { top: 80, bottom: 80, left: 100, right: 100 },
      children: [
        docPara([docRun(role, { bold: true, size: SIGN_SIZE_HP })], {
          alignment: AlignmentType.CENTER,
          after: 40,
          keepNext: true,
        }),
        docPara(
          [docRun('(Ký và ghi rõ họ tên)', { italics: true, size: SMALL_SIZE_HP, color: '57534E' })],
          {
            alignment: AlignmentType.CENTER,
            after: 1000,
          },
        ),
      ],
    });

  return new Table({
    width: { size: CONTENT_WIDTH_TWIP, type: WidthType.DXA },
    columnWidths: [halfWidth, CONTENT_WIDTH_TWIP - halfWidth],
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          makeSigCell('BÊN B', halfWidth),
          makeSigCell('BÊN A', CONTENT_WIDTH_TWIP - halfWidth),
        ],
      }),
    ],
  });
}

/**
 * Tạo đối tượng Document OpenXML (.docx) chuẩn A4 theo mẫu thực tế của Công ty TNHH Logen Development.
 */
export function buildRentalContractDocx(
  property: ContractPropertyInput,
  settings: ContractSystemSettings = {},
): Document {
  const ctx = resolveContractContext(property, settings);
  const serviceFeeLabel =
    ctx.serviceFeeValue > 0 ? `${formatContractCurrency(ctx.serviceFeeValue)} / tháng` : 'Miễn phí';
  const durationMonthsText = ctx.leaseMonths ? `${ctx.leaseMonths} tháng` : '...... tháng';
  const hasEndDate = ctx.leaseEndDateLabel && ctx.leaseEndDateLabel !== '..../..../20....';

  const durationRuns: TextRun[] = [
    docRun('Thời hạn thuê là '),
    docRun(durationMonthsText, { bold: true }),
    docRun(' kể từ ngày '),
    docRun(ctx.leaseStartDateLabel, { bold: true }),
  ];
  if (hasEndDate) {
    durationRuns.push(docRun(' đến hết ngày '), docRun(ctx.leaseEndDateLabel, { bold: true }));
  }
  durationRuns.push(docRun('.'));

  const article5Children: Paragraph[] = [
    docPara('Bên A và Bên B thực hiện đúng các điều khoản ghi trong hợp đồng.'),
    docPara(
      'Trường hợp có tranh chấp hoặc một bên vi phạm hợp đồng thì hai bên cùng nhau bàn bạc giải quyết, nếu không giải quyết được thì yêu cầu cơ quan có thẩm quyền giải quyết.',
    ),
    docPara([
      docRun('Hợp đồng được lập thành '),
      docRun('02', { bold: true }),
      docRun(' bản có giá trị ngang nhau, mỗi bên giữ '),
      docRun('01', { bold: true }),
      docRun(' bản.'),
    ]),
  ];

  if (ctx.rentalNotes) {
    article5Children.push(
      docPara([
        docRun('Ghi chú bàn giao và thỏa thuận riêng: '),
        docRun(ctx.rentalNotes, { bold: true }),
      ]),
    );
  }

  return new Document({
    creator: `Hệ thống ${ctx.brand}`,
    title: `${ctx.contractTitle} - ${ctx.code}`,
    description: `Hợp đồng thuê ${ctx.code} xuất theo mẫu Công ty TNHH Logen Development`,
    sections: [
      {
        properties: {
          page: {
            size: {
              width: A4_WIDTH_TWIP,
              height: A4_HEIGHT_TWIP,
            },
            margin: {
              top: MARGIN_TOP_TWIP,
              bottom: MARGIN_BOTTOM_TWIP,
              left: MARGIN_LEFT_TWIP,
              right: MARGIN_RIGHT_TWIP,
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  docRun(`${ctx.contractNo} | Trang `, { size: 20, color: '78716C' }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT_NAME,
                    size: 20,
                    color: '78716C',
                  }),
                  docRun(' / ', { size: 20, color: '78716C' }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: FONT_NAME,
                    size: 20,
                    color: '78716C',
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // Quốc hiệu - Tiêu ngữ - Tiêu đề
          docPara([docRun('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', { bold: true })], {
            alignment: AlignmentType.CENTER,
            after: 20,
          }),
          docPara([docRun('Độc lập - Tự do - Hạnh phúc', { bold: true })], {
            alignment: AlignmentType.CENTER,
            after: 20,
          }),
          docPara([docRun('---oOo---', { size: SMALL_SIZE_HP })], {
            alignment: AlignmentType.CENTER,
            after: 120,
          }),
          docPara([docRun(ctx.contractTitle, { bold: true, size: TITLE_SIZE_HP })], {
            alignment: AlignmentType.CENTER,
            after: 30,
          }),
          docPara([docRun(`Số: ${ctx.contractNo}`, { italics: true, size: SMALL_SIZE_HP, color: '44403C' })], {
            alignment: AlignmentType.CENTER,
            after: 120,
          }),

          // Bên A: Bên cho thuê
          docPara([docRun('BÊN A: BÊN CHO THUÊ', { bold: true })], {
            alignment: AlignmentType.LEFT,
            after: 40,
            keepNext: true,
          }),
          docPara([docRun(ctx.companyLegalName, { bold: true })], {
            alignment: AlignmentType.LEFT,
            after: 40,
          }),
          docPara([
            docRun('Mã số thuế: '),
            docRun(ctx.companyTaxCode, { bold: true }),
            docRun(` cấp ngày ${ctx.companyTaxIssueDate} tại ${ctx.companyTaxIssuePlace}.`),
          ]),
          docPara(`Địa chỉ: ${ctx.landlordAddress}.`),
          docPara([
            docRun('Do Ông: '),
            docRun(ctx.landlordRepresentative, { bold: true }),
          ]),
          docPara([
            docRun('CCCD số: '),
            docRun(ctx.landlordCitizenId, { bold: true }),
          ]),
          docPara(`Chức vụ: ${ctx.landlordRole}`),
          docPara('Là người ký hợp đồng.', { after: 100 }),

          // Bên B: Bên thuê
          docPara(
            [docRun(`BÊN B: ${ctx.isCommercial ? 'BÊN THUÊ MẶT BẰNG' : 'BÊN THUÊ PHÒNG'}`, { bold: true })],
            {
              alignment: AlignmentType.LEFT,
              after: 40,
              keepNext: true,
            },
          ),
          docPara([
            docRun('Họ và tên: '),
            docRun(ctx.tenantName, { bold: true }),
          ], { alignment: AlignmentType.LEFT, after: 40 }),
          docPara([
            docRun('Năm sinh: '),
            docRun(ctx.tenantBirthYear, { bold: true }),
          ], { alignment: AlignmentType.LEFT, after: 40 }),
          docPara([
            docRun('CCCD: '),
            docRun(ctx.tenantCccd, { bold: true }),
            docRun('   |   Ngày cấp: '),
            docRun(ctx.tenantCccdDate, { bold: true }),
            docRun('   |   Nơi cấp: '),
            docRun(ctx.tenantCccdPlace, { bold: true }),
          ], { alignment: AlignmentType.LEFT, after: 40 }),
          docPara([
            docRun('Thường trú: '),
            docRun(ctx.tenantPermanentAddress, { bold: true }),
          ], { alignment: AlignmentType.LEFT, after: 40 }),
          docPara([
            docRun('Số điện thoại: '),
            docRun(ctx.tenantPhone, { bold: true }),
          ], { alignment: AlignmentType.LEFT, after: 40 }),
          docPara('Là người ký hợp đồng.', { alignment: AlignmentType.LEFT, after: 100 }),

          docPara('Hai bên cùng thỏa thuận và đồng ý với nội dung sau:', {
            alignment: AlignmentType.LEFT,
            after: 80,
          }),

          // Điều 1
          docArticleHeading('Điều 1:'),
          docPara([
            docRun(`Bên A đồng ý cho Bên B thuê một ${ctx.unitNoun} số `),
            docRun(ctx.code, { bold: true }),
            docRun(` (${ctx.name}, diện tích `),
            docRun(ctx.areaLabel, { bold: true }),
            docRun(') thuộc tòa nhà '),
            docRun(ctx.houseName, { bold: true }),
            docRun(', địa chỉ '),
            docRun(ctx.fullAddress, { bold: true }),
            docRun('.'),
          ]),
          docPara(durationRuns),
          docPara([
            docRun('Đơn giá điện: '),
            docRun(`${formatContractCurrency(ctx.elecRate)} / kWh`, { bold: true }),
            docRun('; đơn giá nước: '),
            docRun(`${formatContractCurrency(ctx.waterRate)} / m³`, { bold: true }),
            docRun('; phí dịch vụ: '),
            docRun(serviceFeeLabel, { bold: true }),
            docRun('. Chỉ số bàn giao ban đầu: Điện '),
            docRun(ctx.initialElecText, { bold: true }),
            docRun(', Nước '),
            docRun(ctx.initialWaterText, { bold: true }),
            docRun('.'),
          ]),

          // Điều 2
          docArticleHeading('Điều 2:'),
          docPara([
            docRun('Giá tiền thuê là '),
            docRun(`${formatContractCurrency(ctx.rentValue)}/tháng`, { bold: true }),
            docRun(' (Bằng chữ: '),
            docRun(numberToVietnameseWords(ctx.rentValue), { italics: true }),
            docRun(').'),
          ]),
          docPara([
            docRun('Tiền thuê phòng Bên B thanh toán cho Bên A '),
            docRun(`${ctx.paymentWindowLabel} Tây hàng tháng`, { bold: true }),
            docRun(' qua tài khoản '),
            docRun(ctx.accountName, { bold: true }),
            docRun(', số tài khoản '),
            docRun(ctx.accountNumber, { bold: true }),
            docRun(` (${ctx.bankName}).`),
          ]),
          docPara([
            docRun('Bên B đặt tiền thế chân trước '),
            docRun(formatContractCurrency(ctx.depositValue), { bold: true }),
            docRun(' (Bằng chữ: '),
            docRun(numberToVietnameseWords(ctx.depositValue), { italics: true }),
            docRun(') cho Bên A. Tiền thế chân sẽ được trả lại đầy đủ cho Bên thuê khi hết hợp đồng thuê và Bên thuê phải báo trước cho Bên cho thuê là '),
            docRun(`${ctx.noticeDays} ngày`, { bold: true }),
            docRun(', đồng thời thanh toán đầy đủ tiền điện, nước, phí dịch vụ và các khoản khác liên quan.'),
          ]),

          // Điều 3
          docArticleHeading('Điều 3:', 'Trách nhiệm Bên A.'),
          docPara(
            `Giao ${ctx.unitNoun}, trang thiết bị trong ${ctx.unitNoun} và trong khu vực cho Bên B đúng ngày ký hợp đồng.`,
          ),
          docPara(
            'Hướng dẫn Bên B chấp hành đúng các quy định của địa phương, hoàn tất mọi thủ tục giấy tờ đăng ký tạm trú cho Bên B.',
          ),

          // Điều 4
          docArticleHeading('Điều 4:', 'Trách nhiệm Bên B.'),
          docPara('Trả tiền thuê hàng tháng theo hợp đồng.'),
          docPara(
            `Sử dụng đúng mục đích ${ctx.usagePurpose}, chịu mọi trách nhiệm về vệ sinh ${ctx.unitNoun} và khu vực chung. Không gây ồn ào ảnh hưởng đến những người xung quanh trong khu nhà trọ.`,
          ),
          docPara('Đưa người lạ (không đăng ký) phải báo với quản lý để giải quyết.'),
          docPara(
            `Không cất giấu, chứa chấp những đồ vật và chất cấm do pháp luật quy định trong ${ctx.unitNoun} cũng như trong khu nhà trọ.`,
          ),
          docPara(
            'Đồ đạc, trang thiết bị trong nhà phải có trách nhiệm bảo quản cẩn thận, không làm hư hỏng, mất mát.',
          ),
          docPara('Chịu trách nhiệm đền bù thiệt hại về những gì do mình gây ra trong quá trình thuê.'),
          docPara('Tuân thủ tất cả mọi nội quy của khu nhà trọ.'),

          // Điều 5
          docArticleHeading('Điều 5:', 'Điều khoản chung.'),
          ...article5Children,

          // Ngày ký & Chữ ký
          docPara(
            [
              docRun(
                `TP. Hồ Chí Minh, ngày ${ctx.signDay} tháng ${ctx.signMonth} năm ${ctx.contractYear}`,
                { italics: true },
              ),
            ],
            {
              alignment: AlignmentType.RIGHT,
              before: 180,
              after: 80,
              keepNext: true,
            },
          ),
          createSignatureTable(),
        ],
      },
    ],
  });
}

/**
 * Tạo Buffer file .docx OpenXML thật (dùng cho test / export phía server hoặc Node script).
 */
export async function buildRentalContractDocxBuffer(
  property: ContractPropertyInput,
  settings: ContractSystemSettings = {},
): Promise<Uint8Array> {
  const doc = buildRentalContractDocx(property, settings);
  const arrayBuffer = await Packer.toArrayBuffer(doc);
  return new Uint8Array(arrayBuffer);
}

export async function buildRentalContractDocxBlob(
  property: ContractPropertyInput,
  settings: ContractSystemSettings = {},
): Promise<Blob> {
  const doc = buildRentalContractDocx(property, settings);
  return Packer.toBlob(doc);
}
