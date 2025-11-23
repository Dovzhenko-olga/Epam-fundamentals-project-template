import renderProductsList from "./home.js"
import { createRatingMarkup } from "./catalog.js"
import { getProductsAmount } from "./cart.js"

async function loadData() {
  try {
    const response = await fetch('/src/assets/data.json')
    const json = await response.json()
    const data = json.data
    return data
  } catch {
    return []
  }
}


loadData().then(data => {
  renderProductsList(data, '.likes__list', 'You May Also Like', 4)
  renderProduct(data)
})

export default function createProductsCardsMarkup(list) {

  return list
    .map(({ id, imageUrl, name, price, salesStatus }) => {
      const saleHTML = salesStatus ? `<div class="product-item__sale-label">Sale</div>` : ''
      return `
      <li class="selected__item product-item">
        <div class="product-item__card">
          <a class="product-item__img-link go-product" href="/src/html/product.html?id=${id}">
            <img class="product-item__image" src="${imageUrl}" alt="${name}">
          </a>
          <div class="product-item__content">
          <a class="product-item__link go-product" href="/src/html/product.html?id=${id}">
            <h3 class="product-item__title">
              ${name}
            </h3>
          </a>
            <div class="product-item__price">$${price}</div>
            <button id=${id} class="product-item__button purple-button to-cart" href="#">add to cart</button>
          </div>
          <div class="product-item__label-block">
            ${saleHTML}
          </div>
        </div>
      </li>`
    })
    .join('')
}

function createSelectMarkup(option) {

  const arrayOption = option.split(',')

  let markup = ''
  for (const option of arrayOption) {
    markup += `<option value="${option}">${option}</option>`
  }
  return markup
}


function renderProduct(list) {
  const params = new URLSearchParams(window.location.search)
  const productId = params.get('id')
  const currentProduct = list.find(prod => prod.id === productId)

  const productEl = document.querySelector('.product__purchase')
  if (currentProduct) {
    const productMarkup = createProductMarkup(currentProduct)
    productEl.insertAdjacentHTML('beforeend', productMarkup)
  }
}

function createProductMarkup({ id, imageUrl, name, price, rating, category, color, size }) {
  let prodAmount
  let products = JSON.parse(localStorage.getItem('cartArray')) || []
  if (products.find(item => item.id === id)) {
    prodAmount = products.find(item => item.id === id).amount
  }
  const fullStar = Math.floor(rating)
  const emptyStar = 5 - fullStar
  const ratingHTML = createRatingMarkup(fullStar, emptyStar)

  return `
    <div class="product__images">
    <img class="product__main-image" src="${imageUrl}" alt="${name}">
    <img class="product__small-image" src="${imageUrl}" alt="${name}">
    <img class="product__small-image" src="${imageUrl}" alt="${name}">
    <img class="product__small-image" src="${imageUrl}" alt="${name}">
    <img class="product__small-image" src="${imageUrl}" alt="${name}">
  </div>
  <div class="product__description">
    <h1 class="product__title">${name}</h1>
    <div class="product__response">
      <div class="product__rating">${ratingHTML}</div>
      <div class="product__clients">(1 Clients Review)</div>
    </div>
    <div class="product__price">$${price}</div>
    <div class="product__about">
      <p>
        The new Global Explorer Max Comfort Suitcase Prois a bold reimagining of
        travel essentials, designed to elevate every journey. Made with at least 30%
        recycled materials, its lightweight yet impact-resistant shell combines eco-
        conscious innovation with rugged durability.
      </p>
      <p>
        The ergonomic handle and GlideMotion spinner wheels ensure effortless
        mobility while making a statement in sleek design. Inside, the modular
        compartments and adjustable straps keep your belongings secure and
        neatly organized, no matter the destination.
      </p>
    </div>
    <div class="product__selecting filters">
      <label class="filters__label">
        Size
        <select name="size" class="filters__select">
          <option value="">Choose option</option>
          ${createSelectMarkup(size)}
        </select>
      </label>
      <label class="filters__label">
        Color
        <select name="color" class="filters__select">
          <option value="">Choose option</option>
          ${createSelectMarkup(color)}
        </select>
      </label>
      <label class="filters__label">
        Category
        <select name="category" class="filters__select">
          <option value="">Choose option</option>
          ${createSelectMarkup(category)}
        </select>
      </label>
    </div>
    <div class="product__buttons">
      <div id=${id} class="product__counter product-quantity">
        <span class="decrement">-</span>
        <span id=${id} class="product__amount">${prodAmount ?? 1}</span>
        <span class="increment">+</span>
      </div>
      <button id=${id} class="product__button purple-button">Add To Cart</button>
    </div>
    <div class="product__payments">
      <span>Payment:</span>
      <svg class="visa-pay">
        <use href="/src/assets/symbol-defs.svg#icon-visa-pay-logo"></use>
      </svg>
      <svg class="american-express">
        <use href="/src/assets/symbol-defs.svg#icon-american-express-logo"></use>
        </svg>
        <svg class="master-card">
        <use href="/src/assets/symbol-defs.svg#icon-master-card-logo"></use>
      </svg>
      <svg class="paypal">
        <use href="/src/assets/symbol-defs.svg#icon-paypal-logo"></use>
      </svg>
      </div>
      </div>
      `
}

async function updateCounter(operation) {

  const amountItem = document.querySelector('.product__amount')

  let amount = amountItem.textContent
  if (operation === 'decrement') {
    if (amount > 1) {
      amount--
      amountItem.textContent = amount
    }
  } else {
    amount++
    amountItem.textContent = amount
  }
}


document.addEventListener('click', getOperation)

function getOperation(e) {
  const targetElement = e.target
  let operation = ''

  if (targetElement.closest('.product__counter')) {

    if (targetElement.classList.contains('increment')) {
      operation = 'increment'
    } else if (targetElement.classList.contains('decrement')) {
      operation = 'decrement'
    } else {
      return
    }
    updateCounter(operation)
  }
}

document.addEventListener('click', pushToCart)

async function pushToCart(e) {
  const amountItem = document.querySelector('.product__amount')
  const cart = document.querySelector('.cart-header__quantity')

  let productAmount
  if (amountItem) {
    productAmount = +amountItem.textContent
  }
  const targetElement = e.target

  if (targetElement.closest('.product__button')) {
    let productId = targetElement.getAttribute('id')
    let products = JSON.parse(localStorage.getItem('cartArray')) || []
    let product = products.find(prod => prod.id === productId)
    if (!product) {
      try {
        const response = await fetch('/src/assets/data.json')
        const json = await response.json()
        const data = json.data.find(prod => prod.id === productId)
        products.push({ ...data, amount: productAmount })
        cart.textContent = getProductsAmount(products)
        console.log(cart.textContent)
        localStorage.setItem('cartArray', JSON.stringify(products))
      } catch {
        return
      }
    } else {
      products.forEach(item => {
        if (item.id === productId) {
          item.amount = productAmount
        }
      })
      cart.textContent = getProductsAmount(products)
      localStorage.setItem('cartArray', JSON.stringify(products))
    }
    window.location.assign('/src/html/cart.html')
  }
}

const detailLink = document.querySelector('.detail-title')
const reviewsLink = document.querySelector('.reviews-title')
if (detailLink && reviewsLink) {
  detailLink.addEventListener('click', showInformationPart)
  reviewsLink.addEventListener('click', showInformationPart)

  function showInformationPart() {
    detailLink.classList.toggle('active-title')
    reviewsLink.classList.toggle('active-title')
    const infoDetail = document.querySelector('.information__detail')
    infoDetail.classList.toggle('visually-hidden')
    const infoPart = document.querySelector('.information__reviews')
    infoPart.classList.toggle('visually-hidden')
  }
}

const form = document.querySelector('.adding-form__body');
const messageBox = document.querySelector('.review__form-message');

if (form) {
  checkForm(form, messageBox)
}

export function checkForm(form, messageBox) {
  form.addEventListener('submit', (event) => {

    event.preventDefault()

    if (!form.checkValidity()) {
      form.reportValidity()
      showMessage('❌ Fill in the data correctly.', messageBox)
    } else {
      showMessage('✅ Feedback sent successfully!', messageBox)
      form.reset()
    }
  })
}

export function showMessage(text, messageBox) {
  messageBox.textContent = text

  messageBox.classList.toggle(`${messageBox.classList[0]}--hidden`)
  setTimeout(() => {
    messageBox.textContent = ''
    messageBox.classList.toggle(`${messageBox.classList[0]}--hidden`)
  }, 5000)
}
