import axios from 'axios'
import config from '@/config'

const emailService = {
  async updateIMAPConfig(data) {
    try {
      let res = await axios({
        method: 'POST',
        url: config.BASE_API_LOGIN_URL + '/metru/v3/imap/config',
        data: data,
      })
      return res.data
    } catch (e) {
      throw e.response
    }
  },
  async updateSMTPConfig(data) {
    try {
      let res = await axios({
        method: 'POST',
        url: config.BASE_API_LOGIN_URL + '/metru/v3/imap/smtp/config',
        data: data,
      })
      return res.data
    } catch (e) {
      throw e.response
    }
  },
  async getIMAPConfig() {
    try {
      let res = await axios({
        method: 'GET',
        url: config.BASE_API_LOGIN_URL + '/metru/v3/imap/config',
      })
      return res.data
    } catch (e) {
      console.log('imap service: ', e)
      throw e.response
    }
  },
  async getSMTPConfig() {
    try {
      let res = await axios({
        method: 'GET',
        url: config.BASE_API_LOGIN_URL + '/metru/v3/imap/smtp/config',
      })
      return res.data
    } catch (e) {
      console.log('SMTP service: ', e)
      throw e.response
    }
  },
  async getEmailList() {
    try {
      let res = await axios({
        method: 'GET',
        url: config.BASE_API_LOGIN_URL + '/metru/v3/imap/email/list',
      })
      return res.data
    } catch (e) {
      throw e.response
    }
  },
  async sendEmail(data) {
    try {
      let res = await axios(
        {
          method: 'POST',
          url: config.BASE_API_LOGIN_URL + `/metru/v3/imap/smtp/send`,
          data: data,
        },
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      )
      return res.data
    } catch (e) {
      throw e.response
    }
  },
  async deleteEmail(data) {
    try {
      let res = await axios({
        method: 'GET',
        url: config.BASE_API_LOGIN_URL + `/metru/v3/imap/delete/${data.name}/${data.message_id}`,
      })
      return res.data
    } catch (e) {
      throw e.response
    }
  },
  async getEmail(data) {
    try {
      let res = await axios({
        method: 'GET',
        url: config.BASE_API_LOGIN_URL + `/metru/v3/imap/read/${data.email}/${data.message_id}`,
      })
      return res.data
    } catch (e) {
      throw e.response
    }
  },
}

export default emailService
