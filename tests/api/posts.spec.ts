import { expect, test } from '@playwright/test';

test.describe('Posts API', { tag: '@api' }, () => {
  test('TC_API_001 - Retrieve all posts', async ({ request }) => {
    const response = await request.get('/posts');

    expect(response.status(), 'GET /posts should return status 200').toBe(200);
    expect(
      response.headers()['content-type'],
      'GET /posts should return JSON content',
    ).toContain('application/json');

    const posts = await response.json();
    expect(Array.isArray(posts), 'GET /posts should return an array').toBe(true);
    expect(posts.length, 'GET /posts should return at least one post').toBeGreaterThan(0);

    for (const post of posts.slice(0, 5)) {
      expect(typeof post.id, 'Each post id should be a number').toBe('number');
      expect(typeof post.userId, 'Each post userId should be a number').toBe(
        'number',
      );
      expect(typeof post.title, 'Each post title should be a string').toBe(
        'string',
      );
      expect(typeof post.body, 'Each post body should be a string').toBe(
        'string',
      );
    }
  });

  test('TC_API_002 - Retrieve a specific post', async ({ request }) => {
    const response = await request.get('/posts/1');

    expect(response.status(), 'GET /posts/1 should return status 200').toBe(200);

    const post = await response.json();
    expect(post.id, 'The returned post id should be 1').toBe(1);
    expect(post.userId, 'The returned post userId should be 1').toBe(1);
    expect(typeof post.title, 'The post title should be a string').toBe('string');
    expect(post.title, 'The post title should not be empty').toBeTruthy();
    expect(typeof post.body, 'The post body should be a string').toBe('string');
    expect(post.body, 'The post body should not be empty').toBeTruthy();
  });

  test('TC_API_003 - Create a new post', async ({ request }) => {
    const newPost = {
      title: 'API test post',
      body: 'Created for the posts API test.',
      userId: 1,
    };
    const response = await request.post('/posts', { data: newPost });

    expect(response.status(), 'POST /posts should return status 201').toBe(201);

    const createdPost = await response.json();
    expect(createdPost.title, 'The returned title should match the payload').toBe(
      newPost.title,
    );
    expect(createdPost.body, 'The returned body should match the payload').toBe(
      newPost.body,
    );
    expect(
      createdPost.userId,
      'The returned userId should match the payload',
    ).toBe(newPost.userId);
    expect(
      Number.isInteger(createdPost.id) && createdPost.id > 0,
      'The returned id should be a positive integer',
    ).toBe(true);
  });

  test('TC_API_004 - Update an existing post', async ({ request }) => {
    const updatedPost = {
      title: 'Updated API test post',
      body: 'Updated for the posts API test.',
      userId: 2,
    };
    const response = await request.put('/posts/1', { data: updatedPost });

    expect(response.status(), 'PUT /posts/1 should return status 200').toBe(200);

    const returnedPost = await response.json();
    expect(returnedPost.id, 'The returned post id should be 1').toBe(1);
    expect(
      returnedPost.title,
      'The returned title should match the payload',
    ).toBe(updatedPost.title);
    expect(returnedPost.body, 'The returned body should match the payload').toBe(
      updatedPost.body,
    );
    expect(
      returnedPost.userId,
      'The returned userId should match the payload',
    ).toBe(updatedPost.userId);
  });

  test('TC_API_005 - Delete an existing post', async ({ request }) => {
    const response = await request.delete('/posts/1');

    expect(response.status(), 'DELETE /posts/1 should return status 200').toBe(
      200,
    );
    await expect(
      response.json(),
      'DELETE /posts/1 should return an empty JSON object',
    ).resolves.toEqual({});
  });

  test('TC_API_006 - Retrieve a nonexistent post', async ({ request }) => {
    const response = await request.get('/posts/99999');

    expect(
      response.status(),
      'GET /posts/99999 should return status 404',
    ).toBe(404);
    await expect(
      response.json(),
      'GET /posts/99999 should return an empty JSON object',
    ).resolves.toEqual({});
  });
});
