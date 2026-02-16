'use client'

import { useState, useEffect } from 'react'

const API_URL = 'https://instagram-bookmarks-api.harpreet.workers.dev/api/bookmarks'

const TAGS = ['motivation', 'funny', 'storytelling', 'IRL-useful', 'travel', 'AI']

interface Bookmark {
  id: number
  ig_post_id: string
  ig_post_url: string
  post_type: string
  caption: string
  thumbnail_url: string
  author_username: string
  author_profile_pic: string
  tags: string
  has_visited: boolean
  saved_at: string
}

export default function Home() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [showVisited, setShowVisited] = useState<'all' | 'visited' | 'unvisited'>('all')
  const [editingBookmark, setEditingBookmark] = useState<number | null>(null)
  const [editTags, setEditTags] = useState<string>('')

  // Fetch bookmarks
  const fetchBookmarks = async () => {
    setLoading(true)
    try {
      let url = `${API_URL}?limit=100`
      if (selectedTag) {
        url += `&tag=${selectedTag}`
      }
      if (showVisited !== 'all') {
        url += `&visited=${showVisited === 'visited'}`
      }

      const response = await fetch(url)
      const data = await response.json()
      setBookmarks(data.bookmarks || [])
    } catch (error) {
      console.error('Error fetching bookmarks:', error)
    } finally {
      setLoading(false)
    }
  }

  // Toggle visited status
  const toggleVisited = async (id: number, currentStatus: boolean) => {
    try {
      await fetch(`${API_URL}/${id}/visited`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ has_visited: !currentStatus }),
      })
      fetchBookmarks()
    } catch (error) {
      console.error('Error toggling visited:', error)
    }
  }

  // Update tags
  const updateTags = async (id: number, tags: string) => {
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tags }),
      })
      setEditingBookmark(null)
      fetchBookmarks()
    } catch (error) {
      console.error('Error updating tags:', error)
    }
  }

  // Delete bookmark
  const deleteBookmark = async (id: number) => {
    if (!confirm('Delete this bookmark?')) return
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      fetchBookmarks()
    } catch (error) {
      console.error('Error deleting bookmark:', error)
    }
  }

  useEffect(() => {
    fetchBookmarks()
  }, [selectedTag, showVisited])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">📑 Instagram Bookmarks</h1>
          <p className="text-sm text-gray-600 mt-1">
            {bookmarks.length} bookmark{bookmarks.length !== 1 ? 's' : ''}
          </p>
        </div>
      </header>

      {/* Filters */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
          {/* Tags filter */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">Filter by tag:</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedTag(null)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                  selectedTag === null
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All
              </button>
              {TAGS.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                    selectedTag === tag
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Visited filter */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">Show:</label>
            <div className="flex gap-2">
              <button
                onClick={() => setShowVisited('all')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                  showVisited === 'all'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setShowVisited('visited')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                  showVisited === 'visited'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Visited
              </button>
              <button
                onClick={() => setShowVisited('unvisited')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition ${
                  showVisited === 'unvisited'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Unvisited
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">Loading bookmarks...</p>
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No bookmarks found. Use the Chrome extension to save posts!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {bookmarks.map((bookmark) => (
              <div
                key={bookmark.id}
                className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition ${
                  bookmark.has_visited ? 'opacity-60' : ''
                }`}
              >
                {/* Thumbnail */}
                <a
                  href={bookmark.ig_post_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block aspect-square bg-gray-100 relative"
                >
                  {bookmark.thumbnail_url ? (
                    <img
                      src={bookmark.thumbnail_url}
                      alt="Post thumbnail"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                      <span className="text-4xl">📷</span>
                    </div>
                  )}
                  {bookmark.has_visited && (
                    <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-medium">
                      ✓ Visited
                    </div>
                  )}
                </a>

                {/* Content */}
                <div className="p-3 space-y-2">
                  {/* Author */}
                  {bookmark.author_username && (
                    <div className="flex items-center gap-2">
                      {bookmark.author_profile_pic && (
                        <img
                          src={bookmark.author_profile_pic}
                          alt={bookmark.author_username}
                          className="w-6 h-6 rounded-full"
                        />
                      )}
                      <span className="text-sm font-medium text-gray-900">
                        @{bookmark.author_username}
                      </span>
                    </div>
                  )}

                  {/* Caption */}
                  {bookmark.caption && (
                    <p className="text-sm text-gray-600 line-clamp-2">{bookmark.caption}</p>
                  )}

                  {/* Tags */}
                  {editingBookmark === bookmark.id ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editTags}
                        onChange={(e) => setEditTags(e.target.value)}
                        placeholder="motivation,funny,travel"
                        className="w-full px-2 py-1 text-xs border border-gray-300 rounded"
                      />
                      <div className="flex gap-1">
                        <button
                          onClick={() => updateTags(bookmark.id, editTags)}
                          className="flex-1 px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingBookmark(null)}
                          className="flex-1 px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {bookmark.tags ? (
                        bookmark.tags.split(',').map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full"
                          >
                            {tag.trim()}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-gray-400">No tags</span>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-1 pt-2 border-t border-gray-100">
                    <button
                      onClick={() => toggleVisited(bookmark.id, bookmark.has_visited)}
                      className="flex-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded hover:bg-gray-200"
                    >
                      {bookmark.has_visited ? '↩️ Unvisit' : '✓ Mark Visited'}
                    </button>
                    <button
                      onClick={() => {
                        setEditingBookmark(bookmark.id)
                        setEditTags(bookmark.tags || '')
                      }}
                      className="flex-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded hover:bg-gray-200"
                    >
                      🏷️ Tags
                    </button>
                    <button
                      onClick={() => deleteBookmark(bookmark.id)}
                      className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded hover:bg-red-200"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
