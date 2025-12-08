// src/pages/Users.jsx
import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { userAPI } from '../services/api';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      
      const response = await userAPI.getAllUsers(params);
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadUsers();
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

  return (
    <Container className="mt-4">
      <h1 className="mb-4">Browse Users</h1>

      {/* Search and Filter */}
      <Card className="mb-4">
        <Card.Body>
          <Form onSubmit={handleSearch}>
            <Row>
              <Col md={6}>
                <Form.Control
                  type="text"
                  placeholder="Search by username or name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </Col>
              <Col md={4}>
                <Form.Select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option value="">All Roles</option>
                  <option value="user">Regular Users</option>
                  <option value="critic">Critics</option>
                  <option value="admin">Admins</option>
                </Form.Select>
              </Col>
              <Col md={2}>
                <Button type="submit" className="w-100">
                  Search
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {/* Users Grid */}
      {users.length === 0 ? (
        <div className="text-center my-5">
          <h3 className="text-muted">No users found</h3>
        </div>
      ) : (
        <Row>
          {users.map((user) => (
            <Col key={user._id} md={6} lg={4} className="mb-4">
              <Card className="h-100 shadow-sm">
                <Card.Body>
                  <div className="d-flex align-items-center mb-3">
                    <img
                      src={user.avatar || 'https://via.placeholder.com/60'}
                      alt={user.username}
                      className="rounded-circle me-3"
                      style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                    />
                    <div>
                      <Link
                        to={`/profile/${user._id}`}
                        className="text-decoration-none"
                      >
                        <h5 className="mb-1">
                          {user.username}
                          {user.verifiedCritic && (
                            <span className="critic-badge ms-2">CRITIC</span>
                          )}
                        </h5>
                      </Link>
                      {(user.firstName || user.lastName) && (
                        <p className="text-muted small mb-0">
                          {user.firstName} {user.lastName}
                        </p>
                      )}
                    </div>
                  </div>

                  {user.bio && (
                    <p className="text-muted small mb-3">{user.bio}</p>
                  )}

                  <div className="d-flex justify-content-between text-center">
                    <div>
                      <strong className="d-block">{user.reviewCount || 0}</strong>
                      <small className="text-muted">Reviews</small>
                    </div>
                    <div>
                      <strong className="d-block">{user.followersCount || 0}</strong>
                      <small className="text-muted">Followers</small>
                    </div>
                    <div>
                      <strong className="d-block">{user.followingCount || 0}</strong>
                      <small className="text-muted">Following</small>
                    </div>
                  </div>

                  <Link to={`/profile/${user._id}`}>
                    <Button variant="outline-primary" className="w-100 mt-3">
                      View Profile
                    </Button>
                  </Link>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </Container>
  );
};

export default Users;