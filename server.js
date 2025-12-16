require('dotenv').config()
const express = require('express')
const axios = require('axios')

const app = express()
app.use(express.static('public'))

app.get('/api/user', async (req, res) => {
  try {
    //RANDOM USER 
    const userRes = await axios.get('https://randomuser.me/api/')
    const u = userRes.data.results[0]

    const user = {
      firstName: u.name.first,
      lastName: u.name.last,
      gender: u.gender,
      age: u.dob.age,
      dob: u.dob.date,
      city: u.location.city,
      country: u.location.country,
      address: `${u.location.street.name} ${u.location.street.number}`,
      picture: u.picture.large
    }

    //COUNTRY 
    let country = {
      name: user.country,
      capital: 'N/A',
      languages: 'N/A',
      currency: 'USD',
      flag: ''
    }

    try {
      const countryRes = await axios.get(
        `https://restcountries.com/v3.1/name/${user.country}`
      )
      const c = countryRes.data[0]
      country = {
        name: c.name.common,
        capital: c.capital?.[0] || 'N/A',
        languages: Object.values(c.languages || {}).join(', '),
        currency: Object.keys(c.currencies || { USD: {} })[0],
        flag: c.flags?.png || ''
      }
    } catch (e) {
      console.log('Country API failed')
    }

    //EXCHANGE RATE 
    let exchange = { usd: 'N/A', kzt: 'N/A' }

    try {
      const exchangeRes = await axios.get(
        `https://open.er-api.com/v6/latest/${country.currency}`
      )
      exchange = {
        usd: exchangeRes.data.rates.USD,
        kzt: exchangeRes.data.rates.KZT
      }
    } catch (e) {
      console.log('Exchange API failed')
    }

    //NEWS 
    let news = []

    try {
      const newsRes = await axios.get(
        `https://newsapi.org/v2/top-headlines?language=en&pageSize=5&apiKey=${process.env.NEWS_API_KEY}`
      )
      news = newsRes.data.articles.map(n => ({
        title: n.title,
        description: n.description,
        image: n.urlToImage,
        url: n.url
      }))
    } catch (e) {
      console.log('News API failed')
    }

    //FINAL 
    res.json({ user, country, exchange, news })

  } catch (err) {
    console.error('FATAL ERROR:', err.message)
    res.status(500).json({ error: 'Server error' })
  }
})

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000')
})
