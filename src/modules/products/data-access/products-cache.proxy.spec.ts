import { ProductsCacheProxyService } from './products-cache.proxy';

describe('ProductsCacheProxyService', () => {
  let proxy: ProductsCacheProxyService;
  let cacheManager: any;
  let realService: any;

  interface MockProduct {
    id: string;
    slug: string;
  }

  const mockProduct: MockProduct = {
    id: '1',
    slug: 'iphone',
  };

  beforeEach(() => {
    cacheManager = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      store: {}, 
    };

    realService = {
      findAll: jest.fn(),
      findBySlug: jest.fn(),
      createProduct: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findOne: jest.fn(),
    };

    proxy = new ProductsCacheProxyService(cacheManager, realService);
  });

  it('should return cached product list if exists', async () => {
    cacheManager.get.mockResolvedValue([{ id: 1 }]);

    const result = await proxy.findAll({ page: 1, limit: 10 } as any, 'http://test');

    expect(result).toEqual([{ id: 1 }]);
    expect(realService.findAll).not.toHaveBeenCalled();
  });

  it('should fetch from real service on cache miss', async () => {
    cacheManager.get.mockResolvedValue(null);
    realService.findAll.mockResolvedValue([{ id: 2 }]);

    const result = await proxy.findAll({ page: 1, limit: 10 } as any, 'http://test');

    expect(realService.findAll).toHaveBeenCalled();
    expect(cacheManager.set).toHaveBeenCalled();
    expect(result).toEqual([{ id: 2 }]);
  });

  it('should cache product details by slug', async () => {
    cacheManager.get.mockResolvedValue(null);
    realService.findBySlug.mockResolvedValue(mockProduct);

    const result = (await proxy.findBySlug('iphone')) as MockProduct;

    expect(cacheManager.set).toHaveBeenCalledWith(
      'product:details:iphone',
      mockProduct,
      expect.any(Number),
    );

    expect(result.slug).toBe('iphone');
  });

  it('should invalidate cache on createProduct', async () => {
    realService.createProduct.mockResolvedValue(mockProduct);

    const result = (await proxy.createProduct({} as any, {} as any)) as MockProduct;

    expect(realService.createProduct).toHaveBeenCalled();
    expect(cacheManager.del).toHaveBeenCalledWith('product:details:iphone');
    expect(result.slug).toBe('iphone');
  });
});
