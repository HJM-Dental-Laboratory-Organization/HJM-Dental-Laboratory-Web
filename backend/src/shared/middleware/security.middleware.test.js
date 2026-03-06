const { sanitizeInput, requestSizeLimit } = require('./security.middleware');

describe('Security Middleware', () => {
  let req, res, next;
  
  beforeEach(() => {
    req = {
      body: {},
      query: {},
      params: {},
      headers: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    next = jest.fn();
  });
  
  describe('sanitizeInput', () => {
    it('should remove script tags from body', () => {
      req.body = {
        name: 'Test<script>alert("xss")</script>User',
        description: 'Normal text'
      };
      
      sanitizeInput(req, res, next);
      
      expect(req.body.name).toBe('TestUser');
      expect(req.body.description).toBe('Normal text');
      expect(next).toHaveBeenCalled();
    });
    
    it('should remove event handlers from body', () => {
      req.body = {
        name: 'Test<img src="x" onerror="alert(1)">',
        link: '<a href="#" onclick="alert(1)">Click</a>'
      };
      
      sanitizeInput(req, res, next);
      
      expect(req.body.name).not.toContain('onerror');
      expect(req.body.link).not.toContain('onclick');
      expect(next).toHaveBeenCalled();
    });
    
    it('should remove javascript: protocol', () => {
      req.body = {
        url: 'javascript:alert(1)'
      };
      
      sanitizeInput(req, res, next);
      
      expect(req.body.url).not.toContain('javascript:');
      expect(next).toHaveBeenCalled();
    });
    
    it('should trim whitespace from strings', () => {
      req.body = {
        name: '  Test User  ',
        email: '  test@example.com  '
      };
      
      sanitizeInput(req, res, next);
      
      expect(req.body.name).toBe('Test User');
      expect(req.body.email).toBe('test@example.com');
    });
    
    it('should sanitize query parameters', () => {
      req.query = {
        search: '<script>alert("xss")</script>test',
        filter: 'normal'
      };
      
      sanitizeInput(req, res, next);
      
      expect(req.query.search).toBe('test');
      expect(req.query.filter).toBe('normal');
    });
    
    it('should sanitize URL parameters', () => {
      req.params = {
        id: '123<script>alert(1)</script>'
      };
      
      sanitizeInput(req, res, next);
      
      expect(req.params.id).toBe('123');
    });
    
    it('should handle nested objects', () => {
      req.body = {
        user: {
          name: '<script>alert(1)</script>Test',
          profile: {
            bio: 'Normal<script>Bad</script>Text'
          }
        }
      };
      
      sanitizeInput(req, res, next);
      
      expect(req.body.user.name).toBe('Test');
      expect(req.body.user.profile.bio).toBe('NormalText');
    });
    
    it('should handle arrays', () => {
      req.body = {
        tags: ['<script>alert(1)</script>tag1', 'tag2', 'tag3<script>bad</script>']
      };
      
      sanitizeInput(req, res, next);
      
      expect(req.body.tags[0]).toBe('tag1');
      expect(req.body.tags[1]).toBe('tag2');
      expect(req.body.tags[2]).toBe('tag3');
    });
    
    it('should preserve non-string values', () => {
      req.body = {
        count: 123,
        active: true,
        data: null,
        items: [1, 2, 3]
      };
      
      sanitizeInput(req, res, next);
      
      expect(req.body.count).toBe(123);
      expect(req.body.active).toBe(true);
      expect(req.body.data).toBeNull();
      expect(req.body.items).toEqual([1, 2, 3]);
    });
  });
  
  describe('requestSizeLimit', () => {
    it('should allow requests within size limit', () => {
      req.headers['content-length'] = '1000000'; // 1MB
      const middleware = requestSizeLimit('10mb');
      
      middleware(req, res, next);
      
      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });
    
    it('should reject requests exceeding size limit', () => {
      req.headers['content-length'] = '20000000'; // 20MB
      const middleware = requestSizeLimit('10mb');
      
      middleware(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(413);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'PAYLOAD_TOO_LARGE',
          message: 'Request body size exceeds limit of 10mb'
        }
      });
      expect(next).not.toHaveBeenCalled();
    });
    
    it('should allow requests without content-length header', () => {
      const middleware = requestSizeLimit('10mb');
      
      middleware(req, res, next);
      
      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });
    
    it('should use default limit of 10mb', () => {
      req.headers['content-length'] = '20000000'; // 20MB
      const middleware = requestSizeLimit();
      
      middleware(req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(413);
    });
  });
});
