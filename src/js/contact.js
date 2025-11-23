import { checkForm } from "./product.js"

const form = document.querySelector('.form')
const messageBox = document.querySelector('.feedback__message')

if (form) {
  checkForm(form, messageBox)
}