import JSZip from 'jszip';

export interface AppStoreAssetSpec {
  id: string;
  title: string;
  category: 'iphone' | 'ipad' | 'header';
  dimensions: string;
  slotLabel: string;
  url: string;
  zipPath: string;
  fileName: string;
}

export const APP_STORE_ASSETS: AppStoreAssetSpec[] = [
  {
    id: 'iphone-medium-1',
    title: 'Projects Overview',
    category: 'iphone',
    dimensions: '1206 × 2622 px',
    slotLabel: 'iPhone Dynamic Island (Medium)',
    url: '/appstore-assets/SiteFocus-iPhone-DynamicIsland-Medium-1-1206x2622.png',
    zipPath: 'iPhone-Dynamic-Island-Medium/SiteFocus-iPhone-DynamicIsland-Medium-1-1206x2622.png',
    fileName: 'SiteFocus-iPhone-DynamicIsland-Medium-1-1206x2622.png',
  },
  {
    id: 'iphone-medium-2',
    title: 'Daily Reports & Site Photos',
    category: 'iphone',
    dimensions: '1206 × 2622 px',
    slotLabel: 'iPhone Dynamic Island (Medium)',
    url: '/appstore-assets/SiteFocus-iPhone-DynamicIsland-Medium-2-1206x2622.png',
    zipPath: 'iPhone-Dynamic-Island-Medium/SiteFocus-iPhone-DynamicIsland-Medium-2-1206x2622.png',
    fileName: 'SiteFocus-iPhone-DynamicIsland-Medium-2-1206x2622.png',
  },
  {
    id: 'iphone-medium-alt',
    title: 'Projects Overview (Alt Size)',
    category: 'iphone',
    dimensions: '1179 × 2556 px',
    slotLabel: 'iPhone Dynamic Island (Alt Medium)',
    url: '/appstore-assets/SiteFocus-iPhone-DynamicIsland-Medium-1179x2556.png',
    zipPath: 'iPhone-Dynamic-Island-Medium/SiteFocus-iPhone-DynamicIsland-Medium-1179x2556.png',
    fileName: 'SiteFocus-iPhone-DynamicIsland-Medium-1179x2556.png',
  },
  {
    id: 'ipad-13-portrait-1',
    title: 'iPad Projects Workspace (Portrait)',
    category: 'ipad',
    dimensions: '2064 × 2752 px',
    slotLabel: '13-inch iPad Display (Primary)',
    url: '/appstore-assets/SiteFocus-iPad-13inch-Portrait-1-2064x2752.png',
    zipPath: 'iPad-13-inch/SiteFocus-iPad-13inch-Portrait-1-2064x2752.png',
    fileName: 'SiteFocus-iPad-13inch-Portrait-1-2064x2752.png',
  },
  {
    id: 'ipad-13-portrait-2',
    title: 'iPad Reports & Photos (Portrait)',
    category: 'ipad',
    dimensions: '2064 × 2752 px',
    slotLabel: '13-inch iPad Display (Primary)',
    url: '/appstore-assets/SiteFocus-iPad-13inch-Portrait-2-2064x2752.png',
    zipPath: 'iPad-13-inch/SiteFocus-iPad-13inch-Portrait-2-2064x2752.png',
    fileName: 'SiteFocus-iPad-13inch-Portrait-2-2064x2752.png',
  },
  {
    id: 'ipad-13-landscape',
    title: 'iPad Split Workspace (Landscape)',
    category: 'ipad',
    dimensions: '2752 × 2064 px',
    slotLabel: '13-inch iPad Display (Landscape)',
    url: '/appstore-assets/SiteFocus-iPad-13inch-Landscape-2752x2064.png',
    zipPath: 'iPad-13-inch/SiteFocus-iPad-13inch-Landscape-2752x2064.png',
    fileName: 'SiteFocus-iPad-13inch-Landscape-2752x2064.png',
  },
  {
    id: 'ipad-13-legacy',
    title: 'iPad 13-inch (2048 × 2732 Alt)',
    category: 'ipad',
    dimensions: '2048 × 2732 px',
    slotLabel: '13-inch iPad Display (2048px)',
    url: '/appstore-assets/SiteFocus-iPad-13inch-2048x2732.png',
    zipPath: 'iPad-13-inch/SiteFocus-iPad-13inch-2048x2732.png',
    fileName: 'SiteFocus-iPad-13inch-2048x2732.png',
  },
  {
    id: 'header-universal',
    title: 'Universal Header & Search Asset',
    category: 'header',
    dimensions: '5244 × 2950 px',
    slotLabel: '16:9 Universal (Header + Search)',
    url: '/appstore-assets/SiteFocus-Header-Search-Universal-5244x2950.png',
    zipPath: 'Header-and-Search-Results/SiteFocus-Header-Search-Universal-5244x2950.png',
    fileName: 'SiteFocus-Header-Search-Universal-5244x2950.png',
  },
  {
    id: 'product-header',
    title: 'Product Page Header',
    category: 'header',
    dimensions: '3840 × 1646 px',
    slotLabel: '21:9 Product Page Header',
    url: '/appstore-assets/SiteFocus-Product-Header-3840x1646.png',
    zipPath: 'Header-and-Search-Results/SiteFocus-Product-Header-3840x1646.png',
    fileName: 'SiteFocus-Product-Header-3840x1646.png',
  },
  {
    id: 'search-results',
    title: 'Search Results Asset',
    category: 'header',
    dimensions: '3840 × 2560 px',
    slotLabel: '3:2 App Store Search Results',
    url: '/appstore-assets/SiteFocus-Search-Results-3840x2560.png',
    zipPath: 'Header-and-Search-Results/SiteFocus-Search-Results-3840x2560.png',
    fileName: 'SiteFocus-Search-Results-3840x2560.png',
  },
];

export const STANDALONE_APP_STORE_ASSETS: AppStoreAssetSpec[] = [
  {
    id: 'standalone-iphone-medium-1',
    title: 'Projects Home Grid (Standalone)',
    category: 'iphone',
    dimensions: '1206 × 2622 px',
    slotLabel: 'iPhone Dynamic Island (Medium)',
    url: '/downloads/standalone-ios/SiteFocus-Standalone-iPhone-DynamicIsland-Medium-1-1206x2622.png',
    zipPath: 'iPhone-Dynamic-Island-Medium/SiteFocus-Standalone-iPhone-DynamicIsland-Medium-1-1206x2622.png',
    fileName: 'SiteFocus-Standalone-iPhone-DynamicIsland-Medium-1-1206x2622.png',
  },
  {
    id: 'standalone-iphone-medium-2',
    title: 'Overview, Workers & Badge MAC',
    category: 'iphone',
    dimensions: '1206 × 2622 px',
    slotLabel: 'iPhone Dynamic Island (Medium)',
    url: '/downloads/standalone-ios/SiteFocus-Standalone-iPhone-DynamicIsland-Medium-2-1206x2622.png',
    zipPath: 'iPhone-Dynamic-Island-Medium/SiteFocus-Standalone-iPhone-DynamicIsland-Medium-2-1206x2622.png',
    fileName: 'SiteFocus-Standalone-iPhone-DynamicIsland-Medium-2-1206x2622.png',
  },
  {
    id: 'standalone-iphone-medium-alt',
    title: 'Projects Home Grid (Alt Size)',
    category: 'iphone',
    dimensions: '1179 × 2556 px',
    slotLabel: 'iPhone Dynamic Island (Alt Medium)',
    url: '/downloads/standalone-ios/SiteFocus-Standalone-iPhone-DynamicIsland-Medium-1179x2556.png',
    zipPath: 'iPhone-Dynamic-Island-Medium/SiteFocus-Standalone-iPhone-DynamicIsland-Medium-1179x2556.png',
    fileName: 'SiteFocus-Standalone-iPhone-DynamicIsland-Medium-1179x2556.png',
  },
  {
    id: 'standalone-ipad-13-portrait-1',
    title: 'iPad Split Workspace & Overview',
    category: 'ipad',
    dimensions: '2064 × 2752 px',
    slotLabel: '13-inch iPad Display (Primary)',
    url: '/downloads/standalone-ios/SiteFocus-Standalone-iPad-13inch-Portrait-1-2064x2752.png',
    zipPath: 'iPad-13-inch/SiteFocus-Standalone-iPad-13inch-Portrait-1-2064x2752.png',
    fileName: 'SiteFocus-Standalone-iPad-13inch-Portrait-1-2064x2752.png',
  },
  {
    id: 'standalone-ipad-13-portrait-2',
    title: 'iPad Workers, Badges & Monitors',
    category: 'ipad',
    dimensions: '2064 × 2752 px',
    slotLabel: '13-inch iPad Display (Primary)',
    url: '/downloads/standalone-ios/SiteFocus-Standalone-iPad-13inch-Portrait-2-2064x2752.png',
    zipPath: 'iPad-13-inch/SiteFocus-Standalone-iPad-13inch-Portrait-2-2064x2752.png',
    fileName: 'SiteFocus-Standalone-iPad-13inch-Portrait-2-2064x2752.png',
  },
  {
    id: 'standalone-ipad-13-landscape',
    title: 'iPad Landscape Overview & Trends',
    category: 'ipad',
    dimensions: '2752 × 2064 px',
    slotLabel: '13-inch iPad Display (Landscape)',
    url: '/downloads/standalone-ios/SiteFocus-Standalone-iPad-13inch-Landscape-2752x2064.png',
    zipPath: 'iPad-13-inch/SiteFocus-Standalone-iPad-13inch-Landscape-2752x2064.png',
    fileName: 'SiteFocus-Standalone-iPad-13inch-Landscape-2752x2064.png',
  },
  {
    id: 'standalone-ipad-13-legacy',
    title: 'iPad 13-inch (2048 × 2732 Alt)',
    category: 'ipad',
    dimensions: '2048 × 2732 px',
    slotLabel: '13-inch iPad Display (2048px)',
    url: '/downloads/standalone-ios/SiteFocus-Standalone-iPad-13inch-2048x2732.png',
    zipPath: 'iPad-13-inch/SiteFocus-Standalone-iPad-13inch-2048x2732.png',
    fileName: 'SiteFocus-Standalone-iPad-13inch-2048x2732.png',
  },
  {
    id: 'standalone-header-universal',
    title: 'Universal Header & Search (Standalone)',
    category: 'header',
    dimensions: '5244 × 2950 px',
    slotLabel: '16:9 Universal (Header + Search)',
    url: '/downloads/standalone-ios/SiteFocus-Standalone-Header-Search-Universal-5244x2950.png',
    zipPath: 'Header-and-Search-Results/SiteFocus-Standalone-Header-Search-Universal-5244x2950.png',
    fileName: 'SiteFocus-Standalone-Header-Search-Universal-5244x2950.png',
  },
  {
    id: 'standalone-product-header',
    title: 'Product Page Header (Standalone)',
    category: 'header',
    dimensions: '3840 × 1646 px',
    slotLabel: '21:9 Product Page Header',
    url: '/downloads/standalone-ios/SiteFocus-Standalone-Product-Header-3840x1646.png',
    zipPath: 'Header-and-Search-Results/SiteFocus-Standalone-Product-Header-3840x1646.png',
    fileName: 'SiteFocus-Standalone-Product-Header-3840x1646.png',
  },
  {
    id: 'standalone-search-results',
    title: 'Search Results Asset (Standalone)',
    category: 'header',
    dimensions: '3840 × 2560 px',
    slotLabel: '3:2 App Store Search Results',
    url: '/downloads/standalone-ios/SiteFocus-Standalone-Search-Results-3840x2560.png',
    zipPath: 'Header-and-Search-Results/SiteFocus-Standalone-Search-Results-3840x2560.png',
    fileName: 'SiteFocus-Standalone-Search-Results-3840x2560.png',
  },
];

export async function downloadAppStoreAssetsZip(edition: 'standalone' | 'webwrapper' = 'webwrapper'): Promise<void> {
  const zip = new JSZip();
  const assets = edition === 'standalone' ? STANDALONE_APP_STORE_ASSETS : APP_STORE_ASSETS;

  await Promise.all(
    assets.map(async (asset) => {
      const res = await fetch(asset.url);
      if (!res.ok) throw new Error(`Failed to fetch ${asset.fileName}`);
      const buf = await res.arrayBuffer();
      zip.file(asset.zipPath, new Uint8Array(buf));
    })
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download =
    edition === 'standalone'
      ? 'SiteFocus-Standalone-AppStore-Media-Kit.zip'
      : 'SiteFocus-AppStore-Screenshots-and-Media.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
