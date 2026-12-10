import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { FiEdit3, FiImage, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi'
import Modal from '@/components/Modal'
import Message from '@/components/Message'
import Pagination from '@/components/Pagination'
import ProductImage from '@/components/ProductImage'
import { TableSkeleton } from '@/components/Loader'
import api, { getErrorMessage } from '@/api/axiosInstance'
import { fetchProducts } from '@/redux/thunks/productThunks'
import { PRODUCT_CATEGORIES } from '@/utils/constants'
import { formatCurrency } from '@/utils/format'
import { validateProduct } from '@/utils/validators'
import { showToast } from '@/utils/toast'

const emptyProduct = {
  name: '',
  description: '',
  price: '',
  category: PRODUCT_CATEGORIES[0],
  stock: '',
  image: '',
  rating: '',
  tags: '',
}

export default function AdminProducts() {
  const dispatch = useDispatch()
  const { items, total, pages, status, error } = useSelector((state) => state.products)
  const [searchParams, setSearchParams] = useSearchParams()
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyProduct)
  const [formErrors, setFormErrors] = useState({})
  const [saveStatus, setSaveStatus] = useState('idle')
  const [saveError, setSaveError] = useState('')
  const editId = searchParams.get('edit')
  const handledEdit = useRef(null)

  const filters = { page, search, category, limit: 10, sort: 'newest' }

  useEffect(() => {
    dispatch(fetchProducts(filters))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, page, search, category])

  const openEdit = (product) => {
    setEditing(product)
    setForm({
      name: product.name || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      category: product.category || PRODUCT_CATEGORIES[0],
      stock: String(product.stock ?? ''),
      image: product.image || '',
      rating: String(product.rating ?? ''),
      tags: (product.tags || []).join(', '),
    })
    setFormErrors({})
    setSaveError('')
    setModalOpen(true)
  }

  useEffect(() => {
    if (!editId || handledEdit.current === editId) return
    const inList = items.find((product) => product._id === editId)
    if (inList) {
      openEdit(inList)
      handledEdit.current = editId
      return
    }
    api
      .get(`/products/${editId}`)
      .then(({ data }) => {
        openEdit(data.data)
        handledEdit.current = editId
      })
      .catch((requestError) => {
        showToast.error(getErrorMessage(requestError))
        handledEdit.current = editId
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId, items])

  const closeModal = () => {
    setModalOpen(false)
    setEditing(null)
    setFormErrors({})
    setSaveError('')
    handledEdit.current = null
    if (searchParams.has('edit')) {
      const next = new URLSearchParams(searchParams)
      next.delete('edit')
      setSearchParams(next, { replace: true })
    }
  }

  const openCreate = () => {
    setEditing(null)
    setForm(emptyProduct)
    setFormErrors({})
    setSaveError('')
    setModalOpen(true)
  }

  const refresh = (targetPage = page) => dispatch(fetchProducts({ ...filters, page: targetPage }))

  const handleSave = async (event) => {
    event.preventDefault()
    const nextErrors = validateProduct(form)
    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors)
      return
    }
    setSaveStatus('loading')
    setSaveError('')
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category.trim(),
      stock: Number(form.stock),
      image: form.image.trim(),
      rating: form.rating === '' ? 0 : Number(form.rating),
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    }
    try {
      if (editing) {
        await api.put(`/products/${editing._id}`, payload)
        showToast.success('Product updated.')
        refresh()
      } else {
        await api.post('/products', payload)
        showToast.success('Product created.')
        setPage(1)
        setSearchInput('')
        setSearch('')
        setCategory('')
        dispatch(fetchProducts({ ...filters, page: 1, search: '', category: '' }))
      }
      setSaveStatus('succeeded')
      closeModal()
    } catch (requestError) {
      setSaveStatus('failed')
      setSaveError(getErrorMessage(requestError))
    }
  }

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return
    try {
      await api.delete(`/products/${product._id}`)
      showToast.success('Product deleted.')
      if (items.length === 1 && page > 1) setPage(page - 1)
      else refresh()
    } catch (requestError) {
      showToast.error(getErrorMessage(requestError))
    }
  }

  const categories = [...new Set([...PRODUCT_CATEGORIES, form.category].filter(Boolean))]

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="eyebrow">Catalogue</span>
          <h1>Product management</h1>
          <p>Create, edit and delete products. Every change is protected by the admin role on the API.</p>
        </div>
        <button type="button" className="btn btn-brand" onClick={openCreate}>
          <FiPlus aria-hidden="true" /> Add product
        </button>
      </div>

      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h2>All products</h2>
            <p>{total} product(s) in the catalogue.</p>
          </div>
        </div>

        <div className="admin-toolbar">
          <form
            className="admin-search"
            onSubmit={(event) => {
              event.preventDefault()
              setPage(1)
              setSearch(searchInput.trim())
            }}
          >
            <FiSearch aria-hidden="true" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search products…"
              aria-label="Search products"
            />
          </form>
          <select
            className="form-select form-select-sm"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value)
              setPage(1)
            }}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {PRODUCT_CATEGORIES.map((option) => (
              <option value={option} key={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <Message variant="danger" title="Could not load products">
            {error}
          </Message>
        )}

        {status === 'loading' ? (
          <TableSkeleton rows={6} />
        ) : items.length === 0 ? (
          <p className="admin-empty">No products match your search.</p>
        ) : (
          <div className="table-responsive">
            <table className="admin-table admin-table--products">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Rating</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="admin-product-cell">
                        <div className="admin-product-media">
                          <ProductImage
                            src={product.image}
                            alt={product.name}
                            category={product.category}
                            className="product-media--thumb"
                          />
                        </div>
                        <div>
                          <strong>{product.name}</strong>
                          <span>{product.description.slice(0, 70)}{product.description.length > 70 ? '…' : ''}</span>
                        </div>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td>{formatCurrency(product.price)}</td>
                    <td>
                      <span className={`stock-count ${product.stock === 0 ? 'is-out' : ''}`}>{product.stock}</span>
                    </td>
                    <td>{Number(product.rating).toFixed(1)} ★</td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="btn btn-icon btn-outline-brand"
                          onClick={() => openEdit(product)}
                          aria-label={`Edit ${product.name}`}
                          title="Edit"
                        >
                          <FiEdit3 aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-icon btn-ghost-danger"
                          onClick={() => handleDelete(product)}
                          aria-label={`Delete ${product.name}`}
                          title="Delete"
                        >
                          <FiTrash2 aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination page={page} pages={pages} onChange={setPage} disabled={status === 'loading'} />
      </div>

      <Modal
        open={modalOpen}
        title={editing ? 'Edit product' : 'Add a new product'}
        onClose={closeModal}
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-light" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" form="product-form" className="btn btn-brand" disabled={saveStatus === 'loading'}>
              {saveStatus === 'loading' ? (
                <>
                  <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Saving…
                </>
              ) : editing ? (
                'Save changes'
              ) : (
                'Create product'
              )}
            </button>
          </>
        }
      >
        {saveError && (
          <Message variant="danger" title="Could not save product">
            {saveError}
          </Message>
        )}
        <form id="product-form" onSubmit={handleSave} noValidate>
          <div className="row g-3">
            <div className="col-md-8">
              <label className="form-label" htmlFor="product-name">
                Product name
              </label>
              <input
                id="product-name"
                className={`form-control ${formErrors.name ? 'is-invalid' : ''}`}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
              {formErrors.name && <p className="field-error">{formErrors.name}</p>}
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="product-category">
                Category
              </label>
              <select
                id="product-category"
                className={`form-select ${formErrors.category ? 'is-invalid' : ''}`}
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              >
                {categories.map((option) => (
                  <option value={option} key={option}>
                    {option}
                  </option>
                ))}
              </select>
              {formErrors.category && <p className="field-error">{formErrors.category}</p>}
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="product-description">
                Description
              </label>
              <textarea
                id="product-description"
                rows="3"
                className={`form-control ${formErrors.description ? 'is-invalid' : ''}`}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
              {formErrors.description && <p className="field-error">{formErrors.description}</p>}
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="product-price">
                Price (USD)
              </label>
              <input
                id="product-price"
                type="number"
                min="0"
                step="0.01"
                className={`form-control ${formErrors.price ? 'is-invalid' : ''}`}
                value={form.price}
                onChange={(event) => setForm({ ...form, price: event.target.value })}
              />
              {formErrors.price && <p className="field-error">{formErrors.price}</p>}
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="product-stock">
                Stock
              </label>
              <input
                id="product-stock"
                type="number"
                min="0"
                step="1"
                className={`form-control ${formErrors.stock ? 'is-invalid' : ''}`}
                value={form.stock}
                onChange={(event) => setForm({ ...form, stock: event.target.value })}
              />
              {formErrors.stock && <p className="field-error">{formErrors.stock}</p>}
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="product-rating">
                Rating (0–5)
              </label>
              <input
                id="product-rating"
                type="number"
                min="0"
                max="5"
                step="0.1"
                className={`form-control ${formErrors.rating ? 'is-invalid' : ''}`}
                value={form.rating}
                onChange={(event) => setForm({ ...form, rating: event.target.value })}
              />
              {formErrors.rating && <p className="field-error">{formErrors.rating}</p>}
            </div>
            <div className="col-md-8">
              <label className="form-label" htmlFor="product-image">
                Image URL
              </label>
              <div className="input-group">
                <span className="input-group-text">
                  <FiImage aria-hidden="true" />
                </span>
                <input
                  id="product-image"
                  className="form-control"
                  value={form.image}
                  onChange={(event) => setForm({ ...form, image: event.target.value })}
                  placeholder="https://…"
                />
              </div>
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="product-tags">
                Tags
              </label>
              <input
                id="product-tags"
                className="form-control"
                value={form.tags}
                onChange={(event) => setForm({ ...form, tags: event.target.value })}
                placeholder="audio, wireless"
              />
            </div>
            {form.image && (
              <div className="col-12">
                <div className="product-form-preview">
                  <ProductImage src={form.image} alt="Preview" category={form.category} className="product-media--thumb" />
                  <span>Image preview</span>
                </div>
              </div>
            )}
          </div>
        </form>
      </Modal>
    </div>
  )
}
