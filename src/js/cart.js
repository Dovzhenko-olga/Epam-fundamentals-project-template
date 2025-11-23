
export async function addToCart(e) {

  const targetElement = e.target

  if (targetElement.closest('.to-cart')) {

    const productId = targetElement.getAttribute('id')
    try {
      const response = await fetch('/src/assets/data.json')
      const json = await response.json()
      const data = json.data.find(prod => prod.id === productId)
      setToStorage(data)
      return data
    } catch {
      return
    }

  }
}

export function getProductsAmount(products) {
  let amount = products.reduce((acc, prod) => acc + prod.amount, 0)
  return amount
}

function setToStorage(prod) {
  let products = JSON.parse(localStorage.getItem('cartArray')) || []

  if (products.find(item => item.id === prod.id)) {
    products.find(item => item.id === prod.id).amount += 1
  } else {
    products.push({ ...prod, amount: 1 })
  }
  const amount = getProductsAmount(products)
  updateAmountMarkup(amount)

  localStorage.setItem('cartArray', JSON.stringify(products))
}

window.addEventListener('storage', (event) => {
  if (event.key === 'cartArray') {
    updateAmountMarkup(getProductsAmount(event.newValue))
  }
})

export function updateAmountMarkup(amount) {
  const cart = document.querySelector('.cart-header__quantity')
  if (amount === 0) cart.style.display = 'none'
  else {
    cart.textContent = amount
    cart.style.display = 'inline-block'
  }
}

function renderCartList() {
  const cartItems = document.querySelector('.cart__items')

  const cartMarkup = createCartMarkup()
  if (cartItems && cartMarkup) cartItems.insertAdjacentHTML('beforeend', cartMarkup)
}

renderCartList()

function createCartMarkup() {

  const cartItems = document.querySelector('.cart__items')
  const cartTitles = document.querySelector('.cart__titles')
  let products = JSON.parse(localStorage.getItem('cartArray'))

  if (!products?.length) {
    if (cartItems) {
      cartItems.style.display = 'none'
    }

    if (cartTitles) {
      cartTitles.textContent = 'Your cart is empty. Use the catalog to add new items.'
      cartTitles.style.display = 'block'
      cartTitles.style.marginBottom = '50px'
    }
  } else {
    return products
      .map(({ id, imageUrl, name, price, amount }) => {
        const total = price * amount
        return `
        <div data-id=${id} class="cart__item">
          <a class="cart__row-item" href="/src/html/product.html?id=${id}">
            <img src="${imageUrl}" alt="${name}">
          </a>
          <a class="cart__row-item product-name" href="/src/html/product.html?id=${id}">${name}</a>
          <div class="cart__row-item">$${price}</div>
          <div id=${id} class="cart__row-item product-quantity">
            <span class="decrement">-</span>
            <span id=${id} class="cart__product-amount">${amount}</span>
            <span class="increment">+</span>
          </div>
          <div id=${id} class="cart__row-item total-price">$${total}</div>
          <div id=${id} class="cart__row-item delete-prod">
            <svg>
              <use href="/src/assets/symbol-defs.svg#icon-trash"></use>
            </svg>
          </div>
        </div>`
      })
      .join('')
  }
}

function updateCounter(productId, operation) {

  const amountItems = document.querySelectorAll('.cart__product-amount')
  let products = JSON.parse(localStorage.getItem('cartArray')) || []
  const cart = document.querySelector('.cart-header__quantity')
  const totalPrices = document.querySelectorAll('.total-price')


  const product = products.find(p => p.id === productId)
  if (!product) return

  if (operation === 'decrement') {
    if (product.amount > 1) {
      product.amount--
      updateAmountText(amountItems, productId, product)
      cart.textContent = +cart.textContent - 1
      updateTotalPrice(totalPrices, productId, product, product.amount)
      localStorage.setItem('cartArray', JSON.stringify(products))
      renderChecker()
    }
  } else {
    product.amount++
    updateAmountText(amountItems, productId, product)
    cart.textContent = +cart.textContent + 1
    updateTotalPrice(totalPrices, productId, product, product.amount)
    localStorage.setItem('cartArray', JSON.stringify(products))
    renderChecker()
  }
}

function updateAmountText(itemsList, productId, product) {
  itemsList.forEach(item => {
    if (item.getAttribute('id') === productId) item.textContent = product.amount
  })
}
function updateTotalPrice(itemsList, productId, product, amount) {

  itemsList.forEach(item => {
    if (item.getAttribute('id') === productId) item.textContent = `$${amount * product.price}`
  })
}

const quantityBlocks = document.querySelectorAll('.product-quantity')

quantityBlocks.forEach(block => block.addEventListener('click', function (event) {
  let target = event.target

  const productId = block.getAttribute('id')
  let operation = ''

  if (target.classList.contains('increment')) {
    operation = 'increment'
  } else if (target.classList.contains('decrement')) {
    operation = 'decrement'
  } else {
    return
  }

  updateCounter(productId, operation)
}))

document.addEventListener('click', deleteProduct)

function deleteProduct(e) {
  let products = JSON.parse(localStorage.getItem('cartArray'))
  const targetElement = e.target.closest('.delete-prod')
  const cart = document.querySelector('.cart-header__quantity')

  if (targetElement?.closest('.delete-prod')) {

    const productId = targetElement.getAttribute('id')

    const productAmount = products.find(prod => prod.id === productId)?.amount ?? 0
    if (cart.textContent) updateAmountMarkup(0)
    cart.textContent = +cart.textContent - productAmount

    products = products.filter(prod => prod.id !== productId)
    document.querySelector(`[data-id="${productId}"]`)?.remove()

    localStorage.setItem('cartArray', JSON.stringify(products))
    renderChecker()
  } else return
}

function renderChecker(gratitude) {
  const checkout = document.querySelector('.shopping-list__checkout')
  let checkoutMarkup = createCheckerMarkup()
  if (checkout) {
    if (gratitude) {
      checkoutMarkup = `<div>${gratitude}</div>`
      checkout.style.display = 'block'
    }

    checkout.innerHTML = checkoutMarkup

    const checkoutBtn = document.querySelector('.cart__bill-btn')
    if (checkoutBtn) checkoutBtn.addEventListener('click', toPay)
  }
}

renderChecker()

function createCheckerMarkup() {

  const checkout = document.querySelector('.shopping-list__checkout')
  let products = JSON.parse(localStorage.getItem('cartArray'))

  if (!products?.length) {

    if (checkout) {
      checkout.style.display = 'none'
    }
  } else {
    const subTotal = products.reduce((acc, el) => acc + el.amount * el.price, 0)

    const isDiscount = subTotal > 3000
    const total = isDiscount ? subTotal - subTotal / 10 + 30 : subTotal + 30
    let discountEl = ''
    if (isDiscount) {
      discountEl = `
        <div class="cart__discount">
          <span>Discount</span>
            <span>$${subTotal / 10}</span>
        </div>
        `
    }

    return `
        <div class="cart__bill-wrapper">
          <div class="cart__sub-total">
            <span>Sub Total</span>
            <span>$${subTotal}</span>
          </div>
          ${discountEl}
          <div class="cart__shipping">
            <span>Shipping</span>
            <span>$30</span>
          </div>
          <div class="cart__total">
            <span>Total</span>
            <span>$${total}</span>
          </div>
        </div>
        <button class="cart__bill-btn purple-button">CHECKOUT</button>
       `
  }
}

const clearBtn = document.querySelector('.clear-button')
if (clearBtn) clearBtn.addEventListener('click', clearCart)

function clearCart() {
  let products = JSON.parse(localStorage.getItem('cartArray'))

  if (products) {
    localStorage.removeItem('cartArray')
    renderChecker()
    renderCartList()
    updateAmountMarkup(0)
  } else return
}

function toPay() {

  localStorage.removeItem('cartArray')
  renderChecker('Thank you for your purchase.')
  renderCartList()
  updateAmountMarkup(0)
}