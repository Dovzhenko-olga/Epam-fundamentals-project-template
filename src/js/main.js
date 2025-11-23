import { addToCart, updateAmountMarkup, getProductsAmount } from "./cart.js"

document.addEventListener('click', documentActions)
document.addEventListener('click', addToCart)

const products = JSON.parse(localStorage.getItem('cartArray'))

const cart = document.querySelector('.cart-header__quantity')

if (products?.length) {
  updateAmountMarkup(getProductsAmount(products))
} else cart.style.display = 'none'


function documentActions(e) {

  const mediaQuery = window.matchMedia('(max-width: 768px)')

  function handleTabletChange(event) {

    const headerTop = document.querySelector('.header__top')
    const social = document.querySelector('.header__social')

    if (event.matches) {
      const targetElement = e.target

      if (targetElement.closest('.header__burger-btn')) {
        document.body.classList.toggle('menu-open')
      }
      const menu = document.querySelector('.menu__body')
      if (document.body.classList.contains('menu-open')) {
        menu.appendChild(social)
      }
    } else {
      headerTop.prepend(social)
      document.body.classList.remove('menu-open')
    }
  }

  handleTabletChange(mediaQuery)

  mediaQuery.addEventListener('change', handleTabletChange)

}

const user = document.querySelector('.js-user')
const lightbox = document.querySelector('.js-lightbox')
const backdrop = document.querySelector('.lightbox__overlay')

user.addEventListener('click', onUserClick)

function onUserClick(e) {

  const targetElement = e.target

  if (!targetElement.closest('.js-user')) {
    return
  }
  e.preventDefault()
  window.addEventListener('keydown', onEscKeyPress)
  lightbox.classList.add('is-open')
}

const closeBtn = document.querySelector('[data-action="close-lightbox"]')
closeBtn.addEventListener('click', closeModal)
backdrop.addEventListener('click', closeModal)

function closeModal() {
  window.removeEventListener('keydown', onEscKeyPress)
  lightbox.classList.remove('is-open')
}
function onEscKeyPress(e) {
  if (e.code === 'Escape') {
    closeModal()
  }
}

const emailInput = document.querySelector('.login-form__input--email')
const REGEXP = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/

function isEmailValid(value) {
  return REGEXP.test(value)
}

if (emailInput) {
  emailInput.addEventListener('change', checkEmail)
}

function checkEmail() {
  if (lightbox.classList.contains('is-open')) {
    if (!isEmailValid(emailInput.value)) {
      const warning = document.createElement('span')
      warning.className = 'warning-message'
      warning.textContent = 'Введіть валідний email'
      warning.style.color = 'red'
      emailInput.insertAdjacentElement('afterend', warning)
      setTimeout(
        () => {
          const warnMessage = document.querySelector('.warning-message')
          warnMessage.remove()
        },
        5000)
    } else return
  }
}

const showPasswordButton = document.querySelector('.eye-btn')
const passwordInput = document.querySelector('.login-form__input--password')

if (showPasswordButton && passwordInput) {
  showPasswordButton.addEventListener('click', showPassword)
}

function showPassword() {
  if (lightbox.classList.contains('is-open')) passwordInput.setAttribute('type', 'text')
  setTimeout(
    () => passwordInput.setAttribute('type', 'password'),
    5000)
}

const loginBtn = document.querySelector('.login-form__button')
loginBtn.addEventListener('click', sendForm)

function sendForm() {
  if (loginBtn && lightbox.classList.contains('is-open')) {
    if (isEmailValid(emailInput.value) && passwordInput.value) {
      emailInput.value = ''
      passwordInput.value = ''
      closeModal()
    } else return
  }
}
