let cart = [];

function addToCart(id, name, price) {
  const item = cart.find(i => i.id === id);

  if (item) {
    item.qty++;
  } else {
    cart.push({ id, name, price, qty: 1 });
  }

  renderCart();
}

function updateQty(productId, newQty) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  if (newQty <= 0) {
    removeItem(productId);
  } else {
    item.qty = newQty;
  }

  renderCart();
}

function removeItem(productId) {
  cart = cart.filter(item => item.id !== productId);
  renderCart();
}

function clearCart() {
  cart = [];
  renderCart();
}

function searchProduct(event) {
  event.preventDefault();

  const searchValue = document
    .getElementById("searchInput")
    .value
    .toLowerCase();

  const products = document.querySelectorAll(".card");

  products.forEach(card => {
    const title = card.querySelector("h5").textContent.toLowerCase();

    if (title.includes(searchValue)) {
      card.parentElement.style.display = "block";
    } else {
      card.parentElement.style.display = "none";
    }
  });
}

function filterCategory(category) {
  const cards = document.querySelectorAll('.row > .col-md-4');

  cards.forEach(card => {
    if (category === 'All' || card.dataset.category === category) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}



function renderCart() {
  const cartModalBody = document.getElementById("cartModalBody");
  cartModalBody.innerHTML = "";

  let totalItems = 0;

  cart.forEach(item => {
    totalItems += item.qty;

    const row = `
      <tr>
        <td>${item.name}</td>
        <td>₱${item.price}</td>
        <td>
          <button class="btn btn-sm btn-secondary"
            onclick="updateQty(${item.id}, ${item.qty - 1})">-</button>
          ${item.qty}
          <button class="btn btn-sm btn-secondary"
            onclick="updateQty(${item.id}, ${item.qty + 1})">+</button>
        </td>
        <td>₱${(item.price * item.qty).toFixed(2)}</td>
        <td>
          <button class="btn btn-sm btn-danger"
            onclick="removeItem(${item.id})">Remove</button>
        </td>
      </tr>
    `;

    cartModalBody.innerHTML += row;
  });

  document.getElementById("cartCount").textContent = totalItems;

  computeTotals();

}


function computeTotals() {
  let subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  let discount = subtotal >= 1000 ? subtotal * 0.10 : 0;
  let taxable = subtotal - discount;
  let tax = taxable * 0.12;
  let shipping = subtotal >= 500 ? 0 : 80;
  let grandTotal = taxable + tax + shipping;

  document.getElementById("subtotal").textContent = subtotal.toFixed(2);
  document.getElementById("discount").textContent = discount.toFixed(2);
  document.getElementById("tax").textContent = tax.toFixed(2);
  document.getElementById("shipping").textContent = shipping.toFixed(2);
  document.getElementById("grandTotal").textContent = grandTotal.toFixed(2);
}

document.getElementById("delivery").addEventListener("change", function () {
  document.getElementById("addressSection").style.display =
    this.value === "Delivery" ? "block" : "none";
});

document.getElementById("checkoutForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("email").value.trim();
  const payment = document.getElementById("payment").value;
  const delivery = document.getElementById("delivery").value;
  const address = document.getElementById("address").value.trim();

  if (!fullName || !email || !payment || !delivery) {
    alert("Please complete all required fields.");
    return;
  }

  if (delivery === "Delivery" && !address) {
    alert("Address required for delivery.");
    return;
  }

  if (cart.length === 0) {
    alert("Cart is empty.");
    return;
  }

  bootstrap.Modal.getInstance(
    document.getElementById("checkoutModal")
  ).hide();

  generateReceipt(fullName, email);
});

function generateReceipt(fullName, email) {
  const orderId = "ORD-2026-" + Math.floor(Math.random() * 100000);
  const now = new Date().toLocaleString();

  let receipt = `
    <p><strong>Order ID:</strong> ${orderId}</p>
    <p><strong>Date:</strong> ${now}</p>
    <p><strong>Name:</strong> ${fullName}</p>
    <p><strong>Email:</strong> ${email}</p>
    <hr>
  `;

  cart.forEach(item => {
    receipt += `
      <p>${item.name} x${item.qty}
      - ₱${(item.price * item.qty).toFixed(2)}</p>
    `;
  });

  receipt += `
    <hr>
    <h5>Grand Total: ₱${document.getElementById("grandTotal").textContent}</h5>
  `;

  document.getElementById("receiptContent").innerHTML = receipt;

  new bootstrap.Modal(
    document.getElementById("receiptModal")
  ).show();

  cart = [];
  renderCart();
}

renderCart();