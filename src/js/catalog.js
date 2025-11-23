
import createProductsCardsMarkup, { showMessage } from "./product.js"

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
  updateUI(data, currentPage, itemsPerPage)
  getSets(data)
  if (saleCheck) saleCheck.addEventListener('change', () => {
    updateUI(data, currentPage, itemsPerPage)
  })
  if (sizeSelect) sizeSelect.addEventListener('change', () => {
    updateUI(data, currentPage, itemsPerPage)
  })
  if (colorSelect) colorSelect.addEventListener('change', () => {
    updateUI(data, currentPage, itemsPerPage)
  })
  if (categorySelect) categorySelect.addEventListener('change', () => {
    updateUI(data, currentPage, itemsPerPage)
  })
  if (sortSelect) sortSelect.addEventListener('change', () => {
    updateUI(data, currentPage, itemsPerPage)
  })
  if (searchInput) searchInput.addEventListener('change', () => {
    nameFilter(data)
  })
  if (clearBtn) clearBtn.addEventListener('click', () => clearFilters(data, currentPage, itemsPerPage))
})


const itemsPerPage = 12
let currentPage = 1

function displayItems(page, products, itemsPerPage) {
  const startIndex = (page - 1) * itemsPerPage
  let filteredProducts = applyFilters(products, salesFilter, sizeFilter, colorFilter, categoryFilter, sortedProducts)

  renderProductsList(filteredProducts, '.gallery__list', startIndex, itemsPerPage)
}

function setupPagination(products, itemsPerPage) {
  const totalPages = Math.ceil(products.length / itemsPerPage)
  const paginationControls = document.querySelector('.gallery__pages-numbers')
  if (paginationControls) {
    paginationControls.innerHTML = ''

    for (let i = 1; i <= totalPages; i++) {
      const button = document.createElement('button')
      button.classList.add('gallery__page')
      button.textContent = i
      if (i === currentPage) {
        button.classList.add('active-btn');
      }
      button.addEventListener('click', () => {
        currentPage = i
        updateUI(products, currentPage, itemsPerPage)
      });
      paginationControls.appendChild(button)
    }

    const nextButton = document.querySelector('.gallery__next-button')
    nextButton.addEventListener('click', () => {
      if (currentPage < totalPages) {
        currentPage++
        updateUI(products, currentPage, itemsPerPage)
      }
    })
  }
}

function updateUI(products, currentPage, itemsPerPage) {
  displayItems(currentPage, products, itemsPerPage)
  setupPagination(products, itemsPerPage)
  const totalPages = Math.ceil(products.length / itemsPerPage)

  const nextButton = document.querySelector('.gallery__next-button')
  if (nextButton) nextButton.disabled = currentPage === totalPages
}

function getProductsCardsMarkup(products, start, amount) {
  const partOfProduct = [...products].splice(start, amount)

  return createProductsCardsMarkup(partOfProduct)
}

function renderProductsList(products, targetBlock, start, amount) {
  const counter = document.querySelector('.gallery__counter')
  if (counter) {
    counter.innerHTML = ''
    const endItemNumber = (start + 1 + amount) <= products.length ? start + 1 + amount : products.length
    counter.append(`Showing ${start + 1}-${endItemNumber} Of ${products.length} Results`)
    const target = document.querySelector(targetBlock)
    target.innerHTML = ''
    const cardsMarkup = getProductsCardsMarkup(products, start, amount)
    target.insertAdjacentHTML('beforeend', cardsMarkup)
  }
}

export function createRatingMarkup(full, empty) {
  let markup = ''
  for (let i = 0; i < full; i++) {
    markup += `
    <svg>
    <use href="/src/assets/symbol-defs.svg#icon-full-star"></use>
    </svg>`
  }
  for (let i = 0; i < empty; i++) {
    markup += `
    <svg>
    <use href="/src/assets/symbol-defs.svg#icon-star"></use>
    </svg>`
  }
  return markup
}

function createSetsItemsMarkup(products) {
  const filteredList = products.filter(prod => prod.category.includes('sets'))


  return filteredList
    .map(({ id, imageUrl, name, price, rating }) => {
      const fullStar = Math.floor(rating)
      const emptyStar = 5 - fullStar
      const ratingHTML = createRatingMarkup(fullStar, emptyStar)
      return `
      <li id=${id} class="sets__item">
        <a class="sets__img-link" href="/src/html/product.html?id=${id}">
          <img class="sets__img" src="${imageUrl}" alt="${name}">
        </a>
        <div class="sets__description">
          <a class="sets__title-link" href="/src/html/product.html?id=${id}">
            <p class="sets__text">${name}</p>
           </a>
          <div class="sets__rating">${ratingHTML}</div>
          <p class="sets__price">$${price}</p>
        </div>
      </li>`
    })
    .join('')
}

function getSets(products) {

  const setsList = document.querySelector('.sets__list')
  if (setsList) setsList.insertAdjacentHTML('afterbegin', createSetsItemsMarkup(products))
}

const hideBtn = document.querySelector('.btn-hide')
const filtersBlock = document.querySelector('.filters__block')
if (hideBtn) hideBtn.addEventListener('click', () => filtersBlock.classList.toggle('visually-hidden'))

const saleCheck = document.querySelector('.filters__checkbox')

function salesFilter(products) {
  let filteredProducts

  if (saleCheck?.checked) {
    filteredProducts = products.filter(prod => prod.salesStatus === true)
  } else {
    filteredProducts = products
  }
  return filteredProducts
}

const sizeSelect = document.querySelector('.select-size')

function sizeFilter(products) {
  let filteredProducts

  if (sizeSelect?.value) {
    sizeSelect.classList.add('checked')
    filteredProducts = products.filter(prod => prod.size.split(', ').includes(sizeSelect.value))
  } else {
    sizeSelect?.classList.remove('checked')
    filteredProducts = products
  }
  return filteredProducts
}

const colorSelect = document.querySelector('.select-color')

function colorFilter(products) {
  let filteredProducts

  if (colorSelect?.value) {
    colorSelect.classList.add('checked')
    filteredProducts = products.filter(prod => prod.color === colorSelect.value)
  } else {
    colorSelect?.classList.remove('checked')
    filteredProducts = products
  }
  return filteredProducts
}

const categorySelect = document.querySelector('.select-category')

function categoryFilter(products) {
  let filteredProducts

  if (categorySelect?.value) {
    categorySelect.classList.add('checked')
    filteredProducts = products.filter(prod => prod.category === categorySelect.value)
  } else {
    categorySelect?.classList.remove('checked')
    filteredProducts = products
  }
  return filteredProducts
}

const sortSelect = document.querySelector('.gallery__sorting')

function sortedProducts(products) {
  let filteredProducts

  switch (sortSelect?.value) {
    case 'lowest':
      filteredProducts = [...products].sort((a, b) => a.price - b.price)
      break
    case 'highest':
      filteredProducts = [...products].sort((a, b) => b.price - a.price)
      break
    case 'popularity':
      filteredProducts = [...products].sort((a, b) => b.popularity - a.popularity)
      break
    case 'rating':
      filteredProducts = [...products].sort((a, b) => b.price - a.price)
      break
    default: filteredProducts = products
      break
  }

  if (sortSelect?.value) {
    sortSelect.classList.add('checked')
  } else {
    sortSelect?.classList.remove('checked')
  }
  return filteredProducts
}

const searchInput = document.querySelector('.gallery__search')

function nameFilter(products) {
  const query = searchInput?.value.toLowerCase()

  const searchProduct = products.filter(prod =>
    prod.name.toLowerCase() === query
  )

  if (searchProduct.length) {
    window.location.assign(`/src/html/product.html?id=${searchProduct[0].id}`)
  } else {
    const messageBox = document.querySelector('.gallery__search-message')
    searchInput.value = ''
    showMessage('Product not found.', messageBox)
  }
}

function applyFilters(data, ...filters) {
  return filters.reduce((acc, fun) => fun(acc), data)
}

const clearBtn = document.querySelector('.btn-clear')

function clearFilters(products, currentPage, itemsPerPage) {

  saleCheck.checked = false
  sizeSelect.value = ''
  colorSelect.value = ''
  categorySelect.value = ''
  searchInput.value = ''
  sortSelect.value = ''

  updateUI(products, currentPage, itemsPerPage)
}