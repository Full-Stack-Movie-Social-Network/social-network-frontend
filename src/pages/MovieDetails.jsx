// src/pages/MovieDetails.jsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Form, Alert, Badge } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { movieAPI, reviewAPI, bookmarkAPI } from '../services/api';

const MovieDetails = () => {
  const { tmdbId } = useParams();
  const { isAuthenticated, user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({ content: '', rating: 5 });
  const [reviewError, setReviewError] = useState('');

  const TMDB_IMAGE_BASE = import.meta.env.VITE_TMDB_IMAGE_BASE_URL;

  useEffect(() => {
    loadMovieData();
  }, [tmdbId]);

  const loadMovieData = async () => {
    try {
      setLoading(true);
      const movieRes = await movieAPI.getMovieDetails(tmdbId);
      setMovie(movieRes.data);
      setReviews(movieRes.data.reviews || []);
      setIsBookmarked(movieRes.data.isBookmarked || false);
    } catch (error) {
      console.error('Error loading movie:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) {
      alert('Please login to bookmark movies');
      return;
    }

    try {
      if (isBookmarked) {
        await bookmarkAPI.removeBookmark(tmdbId);
        setIsBookmarked(false);
      } else {
        await bookmarkAPI.createBookmark({ tmdbId });
        setIsBookmarked(true);
      }
    } catch (error) {
      console.error('Bookmark error:', error);
      alert(error.response?.data?.message || 'Error updating bookmark');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');

    if (!isAuthenticated) {
      setReviewError('Please login to write a review');
      return;
    }

    try {
      await reviewAPI.createReview({
        content: reviewForm.content,
        rating: reviewForm.rating,
        tmdbId: parseInt(tmdbId)
      });
      
      setReviewForm({ content: '', rating: 5 });
      setShowReviewForm(false);
      loadMovieData(); // Reload to show new review
    } catch (error) {
      console.error('Review error:', error);
      setReviewError(error.response?.data?.message || 'Error creating review');
    }
  };

  if (loading) {
    return (
      <Container className="mt-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </Container>
    );
  }

  if (!movie) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">Movie not found</Alert>
      </Container>
    );
  }

  const tmdbData = movie.tmdb;
  const localData = movie.local;

  return (
    <Container className="mt-4">
      {/* Movie Header */}
      <Row className="mb-4">
        <Col md={4}>
          <img
            src={
              tmdbData.poster_path
                ? `${TMDB_IMAGE_BASE}/w500${tmdbData.poster_path}`
                : 'https://via.placeholder.com/500x750?text=No+Image'
            }
            alt={tmdbData.title}
            className="img-fluid rounded shadow"
          />
        </Col>
        <Col md={8}>
          <h1>{tmdbData.title}</h1>
          <div className="mb-3">
            <span className="rating-stars fs-5">
              ⭐ {tmdbData.vote_average?.toFixed(1)} / 10
            </span>
            <span className="text-muted ms-3">
              ({tmdbData.vote_count} votes)
            </span>
          </div>

          <div className="mb-3">
            {tmdbData.genres?.map((genre) => (
              <Badge key={genre.id} bg="secondary" className="me-2">
                {genre.name}
              </Badge>
            ))}
          </div>

          <p className="mb-2">
            <strong>Release Date:</strong> {tmdbData.release_date}
          </p>
          {tmdbData.runtime && (
            <p className="mb-3">
              <strong>Runtime:</strong> {tmdbData.runtime} minutes
            </p>
          )}

          <h5>Overview</h5>
          <p>{tmdbData.overview}</p>

          <div className="mt-4">
            <Button
              variant={isBookmarked ? 'success' : 'outline-primary'}
              onClick={handleBookmark}
              className="me-2"
            >
              {isBookmarked ? '✓ Bookmarked' : '+ Bookmark'}
            </Button>
            {isAuthenticated && (
              <Button
                variant="primary"
                onClick={() => setShowReviewForm(!showReviewForm)}
              >
                Write a Review
              </Button>
            )}
          </div>
        </Col>
      </Row>

      {/* Review Form */}
      {showReviewForm && (
        <Card className="mb-4">
          <Card.Body>
            <h4>Write Your Review</h4>
            {reviewError && <Alert variant="danger">{reviewError}</Alert>}
            <Form onSubmit={handleReviewSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Rating</Form.Label>
                <Form.Select
                  value={reviewForm.rating}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, rating: parseInt(e.target.value) })
                  }
                >
                  <option value={5}>⭐⭐⭐⭐⭐ (5 - Excellent)</option>
                  <option value={4}>⭐⭐⭐⭐ (4 - Good)</option>
                  <option value={3}>⭐⭐⭐ (3 - Average)</option>
                  <option value={2}>⭐⭐ (2 - Poor)</option>
                  <option value={1}>⭐ (1 - Terrible)</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Your Review</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  placeholder="Share your thoughts about this movie..."
                  value={reviewForm.content}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, content: e.target.value })
                  }
                  required
                />
              </Form.Group>

              <Button type="submit" variant="primary">
                Submit Review
              </Button>
              <Button
                variant="secondary"
                className="ms-2"
                onClick={() => setShowReviewForm(false)}
              >
                Cancel
              </Button>
            </Form>
          </Card.Body>
        </Card>
      )}

      {/* Reviews Section */}
      <h3 className="mb-3">Reviews ({reviews.length})</h3>
      {reviews.length === 0 ? (
        <p className="text-muted">No reviews yet. Be the first to review!</p>
      ) : (
        reviews.map((review) => (
          <Card key={review._id} className="mb-3 review-card">
            <Card.Body>
              <div className="d-flex align-items-start">
                <img
                  src={review.user?.avatar || 'https://via.placeholder.com/40'}
                  alt={review.user?.username}
                  className="user-avatar me-3"
                />
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <Link
                        to={`/profile/${review.user?._id}`}
                        className="text-decoration-none fw-bold"
                      >
                        {review.user?.username}
                        {review.user?.verifiedCritic && (
                          <span className="critic-badge ms-2">CRITIC</span>
                        )}
                      </Link>
                      <div className="text-muted small">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="rating-stars">
                      {'⭐'.repeat(review.rating)}
                    </div>
                  </div>
                  <p className="mt-2 mb-0">{review.content}</p>
                </div>
              </div>
            </Card.Body>
          </Card>
        ))
      )}
    </Container>
  );
};

export default MovieDetails;