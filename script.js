const API = "https://dummyjson.com/products";

// Global variables
let products = [];
let editingProductId = null;

// Bootstrap Modal Instance helper
let bsModal = null;
function getModalInstance() {
    const modalEl = document.getElementById("productModal");
    if (!bsModal) {
        bsModal = new bootstrap.Modal(modalEl);
    }
    return bsModal;
}

// 1. Get products from API
async function getProducts() {
    try {
        showLoading(true);
        const response = await fetch(API);
        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }
        const data = await response.json();
        products = data.products;
        displayProducts(products);
    } catch (error) {
        console.error(error);
        showError("Failed to load products.");
    } finally {
        showLoading(false);
    }
}

// 2. Display Products in UI
function displayProducts(productsArray) {
    const container = document.getElementById("productContainer");
    container.innerHTML = ""; // Clear previous content

    if (!productsArray || productsArray.length === 0) {
        container.innerHTML = `
            <div class="col-12">
                <div class="alert alert-info text-center" role="alert">No products found.</div>
            </div>`;
        return;
    }

    productsArray.forEach(product => {
        container.innerHTML += `
            <div class="col-md-6 col-lg-4 col-xl-3">
                <div class="card product-card shadow-sm h-100">
                    <img src="${product.thumbnail}" class="card-img-top product-image" alt="${product.title}" style="height: 200px; object-fit: cover;">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title text-truncate">${product.title}</h5>
                        <p class="card-text text-muted small text-truncate" title="${product.description}">${product.description}</p>
                        <span class="badge bg-primary mb-2 align-self-start">${product.category}</span>
                        <p class="card-text fw-bold fs-5 text-success">$${product.price}</p>
                        <div class="mt-auto d-flex gap-2">
                            <button class="btn btn-warning w-50" onclick="editProduct(${product.id})">Edit</button>
                            <button class="btn btn-danger w-50" onclick="deleteProduct(${product.id})">Delete</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
}

// 3. Open Modal for Adding a New Product
function openAddModal() {
    editingProductId = null;
    document.querySelector(".modal-title").textContent = "Add Product";
    document.querySelector("#productForm").reset();
    document.querySelector("#productId").value = "";

    const modalEl = document.getElementById("productModal");
    const modalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
    modalInstance.show();
}

// 4. Open Modal for Editing an Existing Product
function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    editingProductId = id;
    document.querySelector(".modal-title").textContent = "Edit Product";
    document.querySelector("#productId").value = product.id;
    document.querySelector("#title").value = product.title;
    document.querySelector("#price").value = product.price;
    document.querySelector("#category").value = product.category;
    document.querySelector("#thumbnail").value = product.thumbnail;
    document.querySelector("#description").value = product.description;

    getModalInstance().show();
}

// 5. Save Product (Decides Create vs Update)
async function saveProduct() {
    const title = document.querySelector("#title").value.trim();
    const price = parseFloat(document.querySelector("#price").value);
    const category = document.querySelector("#category").value.trim();
    const image = document.querySelector("#thumbnail").value.trim();
    const description = document.querySelector("#description").value.trim();

    if (!title || isNaN(price) || !image) {
        alert("Please fill in all required fields.");
        return;
    }

    const productData = {
        title: title,
        price: price,
        description: description,
        category: category,
        thumbnail: image
    };

    try {
        if (editingProductId) {
            await updateProduct(editingProductId, productData);
        } else {
            await createProduct(productData);
        }
    } catch (error) {
        console.error(error);
        showError("Something went wrong while saving.");
    }
}

// 6. Create New Product (POST API)
async function createProduct(productData) {
    const response = await fetch(`${API}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData)
    });
    const newProduct = await response.json();
    
    // Add locally to the beginning of the list
    products.unshift(newProduct);
    displayProducts(products);
    closeModal();
    alert("Product added successfully!");
}

// 7. Update Existing Product (PUT API)
async function updateProduct(id, productData) {
    const response = await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData)
    });
    const updated = await response.json();

    // Update in local array
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
        products[index] = { ...products[index], ...updated };
        displayProducts(products);
    }
    closeModal();
    alert("Product updated successfully!");
}

// 8. Delete Product (DELETE API)
async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
        await fetch(`${API}/${id}`, {
            method: "DELETE"
        });
        // Remove locally
        products = products.filter(p => p.id !== id);
        displayProducts(products);
        alert("Product deleted successfully!");
    } catch (error) {
        console.error(error);
        showError("Failed to delete product.");
    }
}

// 9. Search Products locally
function searchProducts() {
    const query = document.getElementById("searchInput").value.toLowerCase().trim();
    const filtered = products.filter(p => 
        p.title.toLowerCase().includes(query) || 
        p.category.toLowerCase().includes(query)
    );
    displayProducts(filtered);
}

// 10. Close Modal safely
function closeModal() {
    const modalEl = document.getElementById("productModal");
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) {
        modalInstance.hide();
    }
}

// Loading & Error
function showLoading(show) {
    const loader = document.getElementById("loading");
    if (loader) {
        loader.classList.toggle("d-none", !show);
    }
}

function showError(msg) {
    const errBox = document.getElementById("error");
    const errMsg = document.getElementById("errorMessage");
    if (errBox) {
        errMsg.textContent = msg;
        errBox.classList.remove("d-none");
        setTimeout(() => errBox.classList.add("d-none"), 4000);
    }
}


getProducts();