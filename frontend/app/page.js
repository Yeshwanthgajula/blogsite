"use client"

import { useState, useEffect } from "react"

const API = "http://localhost:8000/blogs.php"
const SERVER = "http://localhost:8000/"

export default function Home() {

  const [blogs, setBlogs] = useState([])
  const [selectedBlog, setSelectedBlog] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [publishDate, setPublishDate] = useState("")
  const [image, setImage] = useState(null)
  const [existingImage, setExistingImage] = useState("")
  const [formKey, setFormKey] = useState(0)

  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)


  // Retrieve all blogs

  async function getBlogs() {

    try {

      const response = await fetch(API, {
        cache: "no-store"
      })

      if (!response.ok) {

        throw new Error("Unable to load blogs")
      }

      const data = await response.json()

      setBlogs(data)

    } catch (error) {

      setMessage(error.message)

    } finally {

      setLoading(false)
    }
  }


  useEffect(() => {

    getBlogs()

  }, [])


  // Reset form

  function resetForm() {

    setTitle("")
    setDescription("")
    setPublishDate("")
    setImage(null)
    setExistingImage("")
    setEditId(null)
    setShowForm(false)
    setFormKey(previous => previous + 1)
  }


  // Open add blog form

  function addBlog() {

    resetForm()
    setSelectedBlog(null)
    setMessage("")
    setShowForm(true)
  }


  // View individual blog

  async function viewBlog(id) {

    try {

      const response = await fetch(
        `${API}?id=${id}`,
        { cache: "no-store" }
      )

      const data = await response.json()

      if (!response.ok) {

        throw new Error(data.message)
      }

      setSelectedBlog(data)
      setShowForm(false)
      setMessage("")

    } catch (error) {

      setMessage(error.message)
    }
  }


  // Open edit form

  function editBlog(blog) {

    setEditId(blog.id)
    setTitle(blog.title)
    setDescription(blog.description)
    setPublishDate(blog.publish_date)
    setImage(null)
    setExistingImage(blog.image)
    setSelectedBlog(null)
    setMessage("")
    setFormKey(previous => previous + 1)
    setShowForm(true)
  }


  // Add or update blog

  async function saveBlog(event) {

    event.preventDefault()

    if (!title.trim() ||
        !description.trim() ||
        !publishDate) {

      setMessage("Please fill all required fields")
      return
    }

    if (title.trim().length > 255) {

      setMessage("Title is too long")
      return
    }

    if (editId === null && !image) {

      setMessage("Please select an image")
      return
    }

    if (image && image.size > 5 * 1024 * 1024) {

      setMessage("Image must not exceed 5 MB")
      return
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ]

    if (image && !allowedTypes.includes(image.type)) {

      setMessage("Please select a JPG, PNG or WEBP image")
      return
    }

    setSaving(true)
    setMessage("")

    try {

      const formData = new FormData()

      formData.append("title", title.trim())

      formData.append(
        "description",
        description.trim()
      )

      formData.append("publish_date", publishDate)

      if (image) {

        formData.append("image", image)
      }

      let response

      // Update existing blog

      if (editId !== null) {

        formData.append("_method", "PUT")

        response = await fetch(`${API}?id=${editId}`, {

          method: "POST",
          body: formData

        })

      } else {

        // Create new blog

        response = await fetch(API, {

          method: "POST",
          body: formData

        })
      }

      const data = await response.json()

      if (!response.ok) {

        throw new Error(
          data.message || "Unable to save blog"
        )
      }

      resetForm()
      setMessage(data.message)

      await getBlogs()

    } catch (error) {

      setMessage(error.message)

    } finally {

      setSaving(false)
    }
  }


  // Delete blog

  async function deleteBlog(id) {

    const confirmed = window.confirm(
      "Are you sure you want to delete this blog?"
    )

    if (!confirmed) {

      return
    }

    try {

      const response = await fetch(`${API}?id=${id}`, {

        method: "DELETE"

      })

      const data = await response.json()

      if (!response.ok) {

        throw new Error(data.message)
      }

      setSelectedBlog(null)
      setMessage(data.message)

      await getBlogs()

    } catch (error) {

      setMessage(error.message)
    }
  }


  return (

    <main>

      <nav className="navbar">

        <h1>Blog<span>Site</span></h1>

        <div className="nav-actions">

          <button
            disabled={saving}
            onClick={() => {

              resetForm()
              setSelectedBlog(null)
              setMessage("")

            }}
          >
            Home
          </button>

          <button
            onClick={addBlog}
            disabled={saving}
          >
            + Add Blog
          </button>

        </div>

      </nav>


      <section className="hero">

        <p>WELCOME TO BLOGSITE</p>

        <h1>Discover Stories. Share Ideas.</h1>

        <p>
          Create, manage and explore blogs in one place.
        </p>

        <button
          onClick={addBlog}
          disabled={saving}
        >
          Write a Blog
        </button>

      </section>


      <section className="container">

        {message && (

          <div className="message" role="status">

            {message}

          </div>
        )}


        {showForm ? (

          <form
            key={formKey}
            className="blog-form"
            onSubmit={saveBlog}
          >

            <h2>

              {editId !== null
                ? "Edit Blog"
                : "Create Blog"}

            </h2>


            <label htmlFor="title">
              Blog Title
            </label>

            <input
              id="title"
              type="text"
              placeholder="Enter blog title"
              value={title}
              maxLength={255}
              onChange={e => setTitle(e.target.value)}
              disabled={saving}
              required
            />


            <label htmlFor="description">
              Description
            </label>

            <textarea
              id="description"
              placeholder="Write your blog..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              disabled={saving}
              required
            />


            <label htmlFor="date">
              Publish Date
            </label>

            <input
              id="date"
              type="date"
              value={publishDate}
              onChange={e => setPublishDate(e.target.value)}
              disabled={saving}
              required
            />


            {/* Display existing image while editing */}

            {editId !== null && existingImage && (

              <div>

                <label>Current Image</label>

                <img
                  src={SERVER + existingImage}
                  alt="Current blog image"
                  style={{
                    width: "100%",
                    maxHeight: "250px",
                    objectFit: "contain",
                    borderRadius: "8px",
                    marginBottom: "15px"
                  }}
                />

              </div>

            )}


            <label htmlFor="image">

              {editId !== null
                ? "Change Blog Image (Optional)"
                : "Blog Image"}

            </label>

            <input
              id="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={e => setImage(
                e.target.files[0] || null
              )}
              disabled={saving}
              required={editId === null}
            />


            {editId !== null && (

              <small>
                Leave this field empty to keep the existing image.
              </small>

            )}


            {image && (

              <p style={{ marginTop: "10px" }}>
                Selected image: {image.name}
              </p>

            )}


            <div className="buttons">

              <button
                type="submit"
                disabled={saving}
              >

                {saving
                  ? "Saving..."
                  : editId !== null
                    ? "Update Blog"
                    : "Publish Blog"}

              </button>

              <button
                type="button"
                className="secondary"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>

            </div>

          </form>


        ) : selectedBlog ? (


          <article className="blog-details">

            <button
              className="secondary"
              onClick={() => setSelectedBlog(null)}
            >
              Back to Blogs
            </button>

            <img
              src={SERVER + selectedBlog.image}
              alt={selectedBlog.title}
            />

            <h1>{selectedBlog.title}</h1>

            <small>{selectedBlog.publish_date}</small>

            <p>{selectedBlog.description}</p>


            <div className="buttons">

              <button
                onClick={() => editBlog(selectedBlog)}
              >
                Edit Blog
              </button>

              <button
                className="danger"
                onClick={() => deleteBlog(selectedBlog.id)}
              >
                Delete Blog
              </button>

            </div>

          </article>


        ) : (


          <>

            <div className="section-heading">

              <h2>Latest Blogs</h2>

              <span>{blogs.length} Posts</span>

            </div>


            {loading && <p>Loading blogs...</p>}


            {!loading && blogs.length === 0 && (

              <div className="empty">

                <h2>No blogs available</h2>

                <p>
                  Create your first blog to get started.
                </p>

                <button onClick={addBlog}>
                  Add Blog
                </button>

              </div>

            )}


            <div className="blog-grid">

              {blogs.map(blog => (

                <article
                  className="blog-card"
                  key={blog.id}
                >

                  <img
                    src={SERVER + blog.image}
                    alt={blog.title}
                  />


                  <div className="card-content">

                    <small>{blog.publish_date}</small>

                    <h2>{blog.title}</h2>

                    <p>

                      {blog.description.length > 120
                        ? blog.description.slice(0, 120) + "..."
                        : blog.description}

                    </p>


                    <button
                      className="read-more"
                      onClick={() => viewBlog(blog.id)}
                    >
                      Read More →
                    </button>


                    <div className="buttons">

                      <button
                        onClick={() => editBlog(blog)}
                      >
                        Edit
                      </button>

                      <button
                        className="danger"
                        onClick={() => deleteBlog(blog.id)}
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                </article>

              ))}

            </div>

          </>

        )}

      </section>


      <footer>

        © 2026 BlogSite. All rights reserved.

      </footer>

    </main>
  )
}