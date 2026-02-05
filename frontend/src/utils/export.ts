import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import * as XLSX from 'xlsx'
import type { Customer, Order } from '@/types/models'

// 酒店信息配置
const HOTEL_INFO = {
  name: '豪华大酒店',
  address: '北京市朝阳区建国路88号',
  phone: '010-88888888',
  email: 'contact@hotel.com',
  taxNumber: '91110105MA0012345'
}

/**
 * 生成报销单HTML内容
 */
export function generateReimbursementHtml(customer: Customer, orders: Order[]): string {
  const currentDate = new Date().toLocaleDateString('zh-CN')
  
  // 计算总费用
  let totalAmount = 0
  let totalNights = 0
  
  const orderDetails = orders.map(order => {
    const nights = Math.ceil(
      (new Date(order.checkOutDate).getTime() - new Date(order.checkInDate).getTime()) / 
      (1000 * 60 * 60 * 24)
    )
    totalNights += nights
    totalAmount += order.totalAmount
    
    return order.rooms.map(room => ({
      roomNumber: room.room?.roomNumber || '-',
      roomType: room.room?.roomType?.name || '-',
      checkInDate: order.checkInDate,
      checkOutDate: order.checkOutDate,
      nights,
      unitPrice: room.roomPrice,
      amount: room.roomPrice * nights
    }))
  }).flat()

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>住宿费用报销单</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'SimSun', '宋体', serif;
      font-size: 14px;
      line-height: 1.6;
      color: #333;
      background: #fff;
    }
    .reimbursement-container {
      width: 210mm;
      min-height: 297mm;
      margin: 0 auto;
      padding: 20mm;
      background: #fff;
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
      border-bottom: 3px double #333;
      padding-bottom: 20px;
    }
    .hotel-name {
      font-size: 28px;
      font-weight: bold;
      margin-bottom: 10px;
      letter-spacing: 8px;
    }
    .doc-title {
      font-size: 22px;
      font-weight: bold;
      margin: 15px 0;
      color: #000;
    }
    .doc-info {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #666;
    }
    .section {
      margin-bottom: 25px;
    }
    .section-title {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 15px;
      padding: 8px 12px;
      background: #f5f5f5;
      border-left: 4px solid #333;
    }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px 30px;
    }
    .info-item {
      display: flex;
      align-items: baseline;
    }
    .info-label {
      font-weight: bold;
      min-width: 100px;
      color: #555;
    }
    .info-value {
      flex: 1;
      border-bottom: 1px solid #ccc;
      padding: 2px 5px;
      min-height: 24px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
    }
    th, td {
      border: 1px solid #333;
      padding: 10px 8px;
      text-align: center;
    }
    th {
      background: #f0f0f0;
      font-weight: bold;
      font-size: 13px;
    }
    td {
      font-size: 12px;
    }
    .text-left {
      text-align: left;
    }
    .text-right {
      text-align: right;
    }
    .total-row {
      background: #f9f9f9;
      font-weight: bold;
    }
    .amount-in-words {
      font-weight: bold;
      font-size: 14px;
    }
    .footer {
      margin-top: 40px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 30px;
    }
    .signature-item {
      display: flex;
      align-items: center;
    }
    .signature-label {
      font-weight: bold;
      min-width: 80px;
    }
    .signature-line {
      flex: 1;
      border-bottom: 1px solid #333;
      height: 30px;
    }
    .stamp-area {
      position: absolute;
      right: 40px;
      bottom: 60px;
      width: 120px;
      height: 120px;
      border: 3px solid #c00;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #c00;
      font-size: 16px;
      font-weight: bold;
      transform: rotate(-15deg);
      opacity: 0.6;
    }
    .hotel-info-footer {
      margin-top: 30px;
      padding-top: 15px;
      border-top: 1px solid #ddd;
      font-size: 11px;
      color: #666;
      text-align: center;
    }
    .notes {
      margin-top: 20px;
      padding: 15px;
      background: #fafafa;
      border: 1px dashed #ccc;
      font-size: 11px;
      color: #666;
    }
    .notes-title {
      font-weight: bold;
      margin-bottom: 8px;
    }
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .reimbursement-container {
        width: 100%;
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <div class="reimbursement-container">
    <div class="header">
      <div class="hotel-name">${HOTEL_INFO.name}</div>
      <div class="doc-title">住宿费用报销单</div>
      <div class="doc-info">
        <span>单据编号：${customer.customerNumber}</span>
        <span>打印日期：${currentDate}</span>
      </div>
    </div>

    <div class="section">
      <div class="section-title">一、客户基本信息</div>
      <div class="info-grid">
        <div class="info-item">
          <span class="info-label">客户姓名：</span>
          <span class="info-value">${customer.fullName}</span>
        </div>
        <div class="info-item">
          <span class="info-label">联系电话：</span>
          <span class="info-value">${customer.phone}</span>
        </div>
        <div class="info-item">
          <span class="info-label">身份证号：</span>
          <span class="info-value">${customer.idCard || '-'}</span>
        </div>
        <div class="info-item">
          <span class="info-label">客户类型：</span>
          <span class="info-value">${customer.customerType === 'VIP' ? 'VIP客户' : customer.customerType === 'CORPORATE' ? '企业客户' : '普通客户'}</span>
        </div>
        <div class="info-item">
          <span class="info-label">单位名称：</span>
          <span class="info-value">${customer.company || '-'}</span>
        </div>
        <div class="info-item">
          <span class="info-label">报销事由：</span>
          <span class="info-value">公务出差住宿</span>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">二、住宿费用明细</div>
      <table>
        <thead>
          <tr>
            <th style="width: 8%">序号</th>
            <th style="width: 12%">房间号</th>
            <th style="width: 15%">房型</th>
            <th style="width: 15%">入住日期</th>
            <th style="width: 15%">退房日期</th>
            <th style="width: 10%">天数</th>
            <th style="width: 12%">单价(元)</th>
            <th style="width: 13%">金额(元)</th>
          </tr>
        </thead>
        <tbody>
          ${orderDetails.length > 0 ? orderDetails.map((detail, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>${detail.roomNumber}</td>
            <td>${detail.roomType}</td>
            <td>${detail.checkInDate}</td>
            <td>${detail.checkOutDate}</td>
            <td>${detail.nights}</td>
            <td class="text-right">${detail.unitPrice.toFixed(2)}</td>
            <td class="text-right">${detail.amount.toFixed(2)}</td>
          </tr>
          `).join('') : `
          <tr>
            <td colspan="8" style="text-align: center; color: #999;">暂无住宿记录</td>
          </tr>
          `}
          <tr class="total-row">
            <td colspan="5" class="text-right">合计</td>
            <td>${totalNights}</td>
            <td>-</td>
            <td class="text-right">${totalAmount.toFixed(2)}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="section">
      <div class="section-title">三、费用汇总</div>
      <div class="info-grid">
        <div class="info-item">
          <span class="info-label">住宿天数：</span>
          <span class="info-value">${totalNights} 天</span>
        </div>
        <div class="info-item">
          <span class="info-label">房间数量：</span>
          <span class="info-value">${orderDetails.length} 间</span>
        </div>
        <div class="info-item" style="grid-column: span 2;">
          <span class="info-label">总金额（小写）：</span>
          <span class="info-value" style="font-size: 16px; font-weight: bold; color: #c00;">¥ ${totalAmount.toFixed(2)}</span>
        </div>
        <div class="info-item" style="grid-column: span 2;">
          <span class="info-label">总金额（大写）：</span>
          <span class="info-value amount-in-words">${amountToChinese(totalAmount)}</span>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">四、签字确认</div>
      <div class="footer">
        <div class="signature-item">
          <span class="signature-label">经办人：</span>
          <span class="signature-line"></span>
        </div>
        <div class="signature-item">
          <span class="signature-label">审核人：</span>
          <span class="signature-line"></span>
        </div>
        <div class="signature-item">
          <span class="signature-label">审批人：</span>
          <span class="signature-line"></span>
        </div>
      </div>
    </div>

    <div class="notes">
      <div class="notes-title">备注说明：</div>
      <div>1. 本报销单一式两份，客户一份，酒店留存一份；</div>
      <div>2. 请妥善保管，遗失不补；</div>
      <div>3. 如有疑问，请联系酒店前台：${HOTEL_INFO.phone}；</div>
      <div>4. 开票信息：${HOTEL_INFO.name} | 税号：${HOTEL_INFO.taxNumber} | 地址：${HOTEL_INFO.address}</div>
    </div>

    <div class="hotel-info-footer">
      ${HOTEL_INFO.name} | 地址：${HOTEL_INFO.address} | 电话：${HOTEL_INFO.phone} | 邮箱：${HOTEL_INFO.email}
    </div>

    <div class="stamp-area">发票<br>专用章</div>
  </div>
</body>
</html>
  `
}

/**
 * 数字金额转中文大写
 */
function amountToChinese(amount: number): string {
  const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖']
  const units = ['', '拾', '佰', '仟']
  const bigUnits = ['', '万', '亿']
  
  const num = Math.round(amount * 100)
  const integer = Math.floor(num / 100)
  const decimal = num % 100
  
  if (integer === 0 && decimal === 0) return '零元整'
  
  let result = ''
  
  // 处理整数部分
  if (integer > 0) {
    let intStr = integer.toString()
    let zeroFlag = false
    let unitIndex = 0
    
    while (intStr.length > 0) {
      const segment = intStr.slice(-4)
      intStr = intStr.slice(0, -4)
      
      let segmentResult = ''
      for (let i = 0; i < segment.length; i++) {
        const digit = parseInt(segment[segment.length - 1 - i])
        if (digit === 0) {
          if (!zeroFlag && segmentResult.length > 0) {
            segmentResult = digits[0] + segmentResult
            zeroFlag = true
          }
        } else {
          segmentResult = digits[digit] + units[i] + segmentResult
          zeroFlag = false
        }
      }
      
      if (segmentResult.length > 0) {
        result = segmentResult + bigUnits[unitIndex] + result
      }
      unitIndex++
    }
    
    result += '元'
  }
  
  // 处理小数部分
  if (decimal === 0) {
    result += '整'
  } else {
    const jiao = Math.floor(decimal / 10)
    const fen = decimal % 10
    if (jiao > 0) result += digits[jiao] + '角'
    if (fen > 0) result += digits[fen] + '分'
  }
  
  return result
}

/**
 * 打印报销单
 */
export function printReimbursement(customer: Customer, orders: Order[]): void {
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    throw new Error('无法打开打印窗口，请检查浏览器设置')
  }
  
  const html = generateReimbursementHtml(customer, orders)
  printWindow.document.write(html)
  printWindow.document.close()
  
  // 等待样式加载完成后打印
  setTimeout(() => {
    printWindow.print()
  }, 500)
}

/**
 * 导出为PDF
 */
export async function exportToPDF(customer: Customer, orders: Order[], filename?: string): Promise<void> {
  const html = generateReimbursementHtml(customer, orders)
  
  // 创建临时容器
  const container = document.createElement('div')
  container.innerHTML = html
  container.style.position = 'fixed'
  container.style.left = '-9999px'
  container.style.top = '0'
  container.style.width = '210mm'
  document.body.appendChild(container)
  
  try {
    const content = container.querySelector('.reimbursement-container') as HTMLElement
    
    const canvas = await html2canvas(content, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff'
    })
    
    const imgData = canvas.toDataURL('image/png')
    
    // 创建PDF
    const pdf = new jsPDF({
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait'
    })
    
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = pdf.internal.pageSize.getHeight()
    
    const imgWidth = canvas.width
    const imgHeight = canvas.height
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight)
    
    const imgX = (pdfWidth - imgWidth * ratio) / 2
    const imgY = 0
    
    pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio)
    
    const defaultFilename = `住宿费用报销单_${customer.fullName}_${new Date().toISOString().split('T')[0]}.pdf`
    pdf.save(filename || defaultFilename)
  } finally {
    document.body.removeChild(container)
  }
}

/**
 * 导出为Excel
 */
export function exportToExcel(customer: Customer, orders: Order[], filename?: string): void {
  // 准备数据
  const orderDetails = orders.map(order => {
    const nights = Math.ceil(
      (new Date(order.checkOutDate).getTime() - new Date(order.checkInDate).getTime()) / 
      (1000 * 60 * 60 * 24)
    )
    
    return order.rooms.map(room => ({
      '客户姓名': customer.fullName,
      '客户电话': customer.phone,
      '身份证号': customer.idCard || '-',
      '房间号': room.room?.roomNumber || '-',
      '房型': room.room?.roomType?.name || '-',
      '入住日期': order.checkInDate,
      '退房日期': order.checkOutDate,
      '住宿天数': nights,
      '单价(元)': room.roomPrice,
      '金额(元)': room.roomPrice * nights,
      '订单号': order.orderNumber,
      '酒店名称': HOTEL_INFO.name,
      '酒店地址': HOTEL_INFO.address,
      '酒店电话': HOTEL_INFO.phone
    }))
  }).flat()
  
  // 添加汇总行
  const totalAmount = orderDetails.reduce((sum, item) => sum + item['金额(元)'], 0)
  const totalNights = orderDetails.reduce((sum, item) => sum + item['住宿天数'], 0)
  
  orderDetails.push({
    '客户姓名': '合计',
    '客户电话': '',
    '身份证号': '',
    '房间号': '',
    '房型': '',
    '入住日期': '',
    '退房日期': '',
    '住宿天数': totalNights,
    '单价(元)': 0,
    '金额(元)': totalAmount,
    '订单号': '',
    '酒店名称': '',
    '酒店地址': '',
    '酒店电话': ''
  })
  
  // 创建工作簿
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(orderDetails)
  
  // 设置列宽
  const colWidths = [
    { wch: 12 },  // 客户姓名
    { wch: 15 },  // 客户电话
    { wch: 20 },  // 身份证号
    { wch: 10 },  // 房间号
    { wch: 15 },  // 房型
    { wch: 12 },  // 入住日期
    { wch: 12 },  // 退房日期
    { wch: 10 },  // 住宿天数
    { wch: 12 },  // 单价
    { wch: 12 },  // 金额
    { wch: 20 },  // 订单号
    { wch: 20 },  // 酒店名称
    { wch: 30 },  // 酒店地址
    { wch: 15 }   // 酒店电话
  ]
  ws['!cols'] = colWidths
  
  XLSX.utils.book_append_sheet(wb, ws, '住宿费用明细')
  
  const defaultFilename = `住宿费用明细_${customer.fullName}_${new Date().toISOString().split('T')[0]}.xlsx`
  XLSX.writeFile(wb, filename || defaultFilename)
}

/**
 * 批量导出客户列表为Excel
 */
export function exportCustomerListToExcel(customers: Customer[], filename?: string): void {
  const data = customers.map(customer => ({
    '客户编号': customer.customerNumber,
    '姓名': customer.fullName,
    '手机号': customer.phone,
    '身份证号': customer.idCard || '-',
    '客户类型': customer.customerType === 'VIP' ? 'VIP客户' : customer.customerType === 'CORPORATE' ? '企业客户' : '普通客户',
    '会员等级': customer.memberLevel,
    '总消费(元)': customer.totalSpent,
    '入住天数': customer.totalNights,
    '最后入住日期': customer.lastVisitedDate || '-',
    '邮箱': customer.email || '-',
    '地址': customer.address || '-'
  }))
  
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(data)
  
  ws['!cols'] = [
    { wch: 18 },  // 客户编号
    { wch: 12 },  // 姓名
    { wch: 15 },  // 手机号
    { wch: 20 },  // 身份证号
    { wch: 12 },  // 客户类型
    { wch: 12 },  // 会员等级
    { wch: 12 },  // 总消费
    { wch: 10 },  // 入住天数
    { wch: 15 },  // 最后入住日期
    { wch: 20 },  // 邮箱
    { wch: 30 }   // 地址
  ]
  
  XLSX.utils.book_append_sheet(wb, ws, '客户列表')
  
  const defaultFilename = `客户列表_${new Date().toISOString().split('T')[0]}.xlsx`
  XLSX.writeFile(wb, filename || defaultFilename)
}
