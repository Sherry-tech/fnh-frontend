import type { Plan } from '~/ts/types/product.type'

const priceObjShape = {
  'JobAd+': {},
  'Jobcode Pro': {},
  RS: {},
}

export const mapPlans = (plans: Plan[]) => {
  if (!plans.length) return
  const filteredPlans = plans.filter(plan => plan.productName && plan.activePlan && plan.productDescription)
  const planPrices = filteredPlans.reduce((priceObj: any, plan) => {
    let planName = plan.productName.toLowerCase()
    let name: 'Jobcode Pro' | 'JobAd+' | 'RS' = planName.includes('jobcode')
      ? 'Jobcode Pro'
      : planName.includes('jobad')
        ? 'JobAd+'
        : 'RS'
    let recCount = plan.maxRecruiter
    let interval = plan.intervalType === 'Year' ? 'yearly' : 'monthly'
    if (!priceObj[name][recCount]) {
      priceObj[name][recCount] = {}
      priceObj[name][recCount][interval] = {}
      priceObj[name][recCount][interval].price = plan.price
      priceObj[name][recCount][interval].id = plan.planId
    } else {
      if (!priceObj[name][recCount][interval]) priceObj[name][recCount][interval] = {}
      priceObj[name][recCount][interval].price = plan.price
      priceObj[name][recCount][interval].id = plan.planId
    }
    return priceObj
  }, priceObjShape)

  const userOpts = Object.keys(planPrices).reduce((opts: any, prod) => {
    opts[prod] = Object.keys(planPrices[prod]).map((count: any) => ({
      value: Number(count),
      label: `${count} ${count === 1 ? 'user' : 'users'}`,
    }))
    return opts
  }, {})

  return {
    plans: planPrices,
    userOptions: userOpts,
  }
}
