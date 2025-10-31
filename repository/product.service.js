import axios from 'axios'
import config from '@/config'

const producstService = {
  async getPlans() {
    try {
      let res = await axios({
        method: 'GET',
        url: config.BASE_API_LOGIN_URL + '/rs/subscription/plan/list',
      })
      return res.data
    } catch (e) {
      throw e.response
    }
  },
  async createSubscription(data) {
    try {
      let res = await axios({
        method: 'POST',
        url: config.BASE_API_LOGIN_URL + '/rs/subscription/create',
        data: data,
      })
      return res.data
    } catch (e) {
      throw e.response
    }
  },
  async updateSubscription(data) {
    try {
      let res = await axios({
        method: 'POST',
        url: config.BASE_API_LOGIN_URL + '/rs/subscription/update/status',
        data: data,
      })
      return res.data
    } catch (e) {
      throw e.response
    }
  },
  async cancelSubscription(data) {
    try {
      let res = await axios({
        method: 'POST',
        url: config.BASE_API_LOGIN_URL + '/rs/subscription/cancel',
        data: data,
      })

      return res.data
    } catch (e) {
      throw e.response
    }
  },
  async subscriptionInfo(id) {
    try {
      let res = await axios({
        method: 'GET',
        url: config.BASE_API_LOGIN_URL + `/rs/subscription/details?subscriptionId=${id}`,
      })
      return res.data
    } catch (e) {
      console.error('error: ', e)
      throw e.response
    }
  },
}

export default producstService
