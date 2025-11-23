import createProductsCardsMarkup from "./product.js"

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
  renderProductsList(data, '.selected__list', 'Selected Products', 4)
  renderProductsList(data, '.new-product__list', 'New Products Arrival', 4)
})

function getRandomIndex(array) {
  return Math.floor(Math.random() * array.length)
}
function getRandomArray(array, amount) {
  const newArray = []
  for (let i = 0; i < amount; i++) {
    const index = getRandomIndex(array)
    newArray.push(array[index])
  }

  return newArray
}

function getProductsCardsMarkup(products, category, amount) {
  const filteredList = products.filter(prod => prod.blocks.includes(category))

  const randomList = getRandomArray(filteredList, amount)

  return createProductsCardsMarkup(randomList)
}

export default function renderProductsList(products, targetBlock, category, amount) {
  const target = document.querySelector(targetBlock)
  const cardsMarkup = getProductsCardsMarkup(products, category, amount)
  if (target)
    target.insertAdjacentHTML('beforeend', cardsMarkup)
}


const slider = document.querySelector('.travel__slider')
const sliderTrack = document.querySelector('.travel__list')
const slides = document.querySelectorAll('.slide')

if (slider) {
  const arrows = slider.querySelector('.slider-arrows')
  const prevButton = arrows.children[0]
  const nextButton = arrows.children[1]

  let currentSlide = 0

  const slideWidth = slides[0].clientWidth

  let slide = function () {
    sliderTrack.style.transform = `translateX(-${currentSlide * slideWidth}px)`

    prevButton.classList.toggle('disabled', currentSlide === 0)
    nextButton.classList.toggle('disabled', currentSlide === slides.length - 1)

  }


  arrows.addEventListener('click', function (event) {
    let target = event.target

    if (target.classList.contains('next-arrow')) {
      if (currentSlide !== slides.length - 1) currentSlide++
    } else if (target.classList.contains('prev-arrow')) {
      if (currentSlide !== 0) currentSlide--
    } else {
      return
    }

    slide()
  })
}