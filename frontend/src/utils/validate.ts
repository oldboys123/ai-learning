// 手机号验证
export const isPhone = (phone: string): boolean => {
  return /^1[3-9]\d{9}$/.test(phone)
}

// 邮箱验证
export const isEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// 身份证号验证
export const isIdCard = (idCard: string): boolean => {
  return /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/.test(idCard)
}

// 护照号验证
export const isPassport = (passport: string): boolean => {
  return /^[a-zA-Z0-9]{6,20}$/.test(passport)
}

// URL验证
export const isUrl = (url: string): boolean => {
  return /^https?:\/\/.+/.test(url)
}

// 数字验证
export const isNumber = (value: any): boolean => {
  return !isNaN(parseFloat(value)) && isFinite(value)
}

// 整数验证
export const isInteger = (value: any): boolean => {
  return isNumber(value) && Number.isInteger(Number(value))
}

// 正整数验证
export const isPositiveInteger = (value: any): boolean => {
  return isInteger(value) && Number(value) > 0
}

// 非空验证
export const isNotEmpty = (value: any): boolean => {
  if (value === null || value === undefined) return false
  if (typeof value === 'string') return value.trim() !== ''
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === 'object') return Object.keys(value).length > 0
  return true
}

// 表单验证规则
export const formRules = {
  // 必填
  required: (message = '此项为必填项') => ({
    required: true,
    message,
    trigger: 'blur'
  }),

  // 手机号
  phone: (message = '请输入正确的手机号') => ({
    validator: (_rule: any, value: string, callback: Function) => {
      if (!value || isPhone(value)) {
        callback()
      } else {
        callback(new Error(message))
      }
    },
    trigger: 'blur'
  }),

  // 邮箱
  email: (message = '请输入正确的邮箱') => ({
    validator: (_rule: any, value: string, callback: Function) => {
      if (!value || isEmail(value)) {
        callback()
      } else {
        callback(new Error(message))
      }
    },
    trigger: 'blur'
  }),

  // 身份证号
  idCard: (message = '请输入正确的身份证号') => ({
    validator: (_rule: any, value: string, callback: Function) => {
      if (!value || isIdCard(value)) {
        callback()
      } else {
        callback(new Error(message))
      }
    },
    trigger: 'blur'
  }),

  // 长度范围
  length: (min: number, max: number, message?: string) => ({
    min,
    max,
    message: message || `长度在 ${min} 到 ${max} 个字符`,
    trigger: 'blur'
  }),

  // 数值范围
  range: (min: number, max: number, message?: string) => ({
    validator: (_rule: any, value: number, callback: Function) => {
      if (value === null || value === undefined || (value >= min && value <= max)) {
        callback()
      } else {
        callback(new Error(message || `数值范围在 ${min} 到 ${max} 之间`))
      }
    },
    trigger: 'blur'
  })
}