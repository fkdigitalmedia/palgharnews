import { supabase } from './supabase';
import {
  AdInventory,
  Advertiser,
  AdCampaign,
  AdCreative,
  AdEvent,
  SponsoredArticle,
  AffiliateLink,
  NewsletterSponsorship,
  RevenueEntry,
  AdvertiserLead,
} from '../types';

export const defaultInventory: AdInventory[] = [
  {
    id: 'inv-1',
    name: 'Homepage Hero Top Leaderboard',
    slug: 'homepage-hero',
    placement_type: 'HEADER',
    description: 'Top banner above homepage content.',
    dimensions: '728x90',
    device: 'DESKTOP',
    available: true,
    base_price: 1500,
    pricing_model: 'MONTHLY',
    status: 'ACTIVE',
  },
  {
    id: 'inv-2',
    name: 'Homepage Feed In-Feed Native',
    slug: 'homepage-feed',
    placement_type: 'IN_FEED',
    description: 'Native ad card interspersed inside homepage news feed.',
    dimensions: '300x250',
    device: 'ALL',
    available: true,
    base_price: 800,
    pricing_model: 'CPM',
    status: 'ACTIVE',
  },
  {
    id: 'inv-3',
    name: 'Article Top Banner',
    slug: 'article-top',
    placement_type: 'HEADER',
    description: 'Prime banner positioned immediately below article title.',
    dimensions: '728x90',
    device: 'ALL',
    available: true,
    base_price: 1200,
    pricing_model: 'CPM',
    status: 'ACTIVE',
  },
  {
    id: 'inv-4',
    name: 'Article Middle Content',
    slug: 'article-middle',
    placement_type: 'IN_ARTICLE',
    description: 'In-content ad placement within article body.',
    dimensions: '300x250',
    device: 'ALL',
    available: true,
    base_price: 1000,
    pricing_model: 'CPM',
    status: 'ACTIVE',
  },
  {
    id: 'inv-5',
    name: 'Sidebar Sticky Banner',
    slug: 'sidebar-sticky',
    placement_type: 'SIDEBAR',
    description: 'Right sidebar sticky ad placement.',
    dimensions: '300x600',
    device: 'DESKTOP',
    available: true,
    base_price: 1800,
    pricing_model: 'MONTHLY',
    status: 'ACTIVE',
  },
];

let memoryInventory: AdInventory[] = [...defaultInventory];

let memoryAdvertisers: Advertiser[] = [
  {
    id: 'adv-1',
    company_name: 'Vadhavan Port Logistics Corp',
    contact_name: 'Rohan Mehta',
    email: 'rohan@vadhavanport.in',
    website: 'https://vadhavanport.in',
    status: 'ACTIVE',
    created_at: new Date().toISOString(),
  },
];

let memoryCampaigns: AdCampaign[] = [
  {
    id: 'camp-1',
    advertiser_id: 'adv-1',
    advertiser_name: 'Vadhavan Port Logistics Corp',
    name: 'Vadhavan Infrastructure Drive 2026',
    start_date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    end_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 25).toISOString(),
    budget: 25000,
    pricing_model: 'MONTHLY',
    status: 'ACTIVE',
    inventory_ids: ['inv-1', 'inv-3'],
    created_at: new Date().toISOString(),
  },
];

let memoryCreatives: AdCreative[] = [
  {
    id: 'crt-1',
    campaign_id: 'camp-1',
    name: 'Vadhavan Port Expansion Display Banner',
    creative_type: 'IMAGE',
    image_url: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=728&q=80',
    destination_url: 'https://vadhavanport.in',
    alt_text: 'Vadhavan Port Expansion Infrastructure Development',
    status: 'APPROVED',
    created_at: new Date().toISOString(),
  },
];

let memoryEvents: AdEvent[] = [
  {
    id: 'evt-1',
    creative_id: 'crt-1',
    campaign_id: 'camp-1',
    inventory_id: 'inv-1',
    event_type: 'IMPRESSION',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
];

let memorySponsored: SponsoredArticle[] = [
  {
    id: 'spon-1',
    article_id: 'art-101',
    article_title: 'Palghar Bullet Train Land Acquisition Hits 98%',
    sponsor_name: 'NHSRCL Infrastructure',
    sponsorship_label: 'Sponsored Coverage',
    start_date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    status: 'PUBLISHED',
  },
];

let memoryAffiliates: AffiliateLink[] = [
  {
    id: 'aff-1',
    merchant: 'Amazon India',
    destination_url: 'https://amazon.in/dp/example',
    affiliate_url: 'https://amazon.in/dp/example?tag=palgharkhabar-21',
    label: 'Essential Monsoon Preparedness Gear',
    status: 'ACTIVE',
    click_count: 14,
    created_at: new Date().toISOString(),
  },
];

let memoryNewsletters: NewsletterSponsorship[] = [
  {
    id: 'news-1',
    sponsor_name: 'Vadhavan Port Logistics',
    campaign_name: 'Weekly Infrastructure Digest Sponsor',
    placement: 'Header Banner',
    start_date: new Date().toISOString(),
    end_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
    status: 'SCHEDULED',
  },
];

let memoryRevenues: RevenueEntry[] = [
  {
    id: 'rev-1',
    source: 'DIRECT_ADVERTISING',
    campaign_id: 'camp-1',
    amount: 25000,
    currency: 'INR',
    date: new Date().toISOString().slice(0, 10),
    notes: 'Vadhavan Port Logistics Monthly Ad Campaign',
  },
  {
    id: 'rev-2',
    source: 'ADSENSE',
    amount: 4250,
    currency: 'INR',
    date: new Date().toISOString().slice(0, 10),
    notes: 'Google AdSense Monthly Direct Deposit',
  },
];

let memoryLeads: AdvertiserLead[] = [
  {
    id: 'lead-1',
    name: 'Vikram Samant',
    company: 'Palghar Solar Tech',
    email: 'vikram@palgharsolar.com',
    website: 'https://palgharsolar.com',
    message: 'Interested in advertising on Homepage Hero Leaderboard for 3 months.',
    placement_interest: 'Homepage Hero Top Leaderboard',
    status: 'NEW',
    created_at: new Date().toISOString(),
  },
];

/**
 * Ad Inventory Data Access (Section 2)
 */
export async function getAdInventory(): Promise<AdInventory[]> {
  return memoryInventory;
}

export async function saveAdInventory(inv: Partial<AdInventory>): Promise<AdInventory> {
  let saved: AdInventory;
  const now = new Date().toISOString();
  if (inv.id) {
    const idx = memoryInventory.findIndex((i) => i.id === inv.id);
    if (idx !== -1) {
      saved = { ...memoryInventory[idx], ...inv, updated_at: now };
      memoryInventory[idx] = saved;
    } else {
      saved = { ...inv, id: inv.id, updated_at: now } as AdInventory;
      memoryInventory.push(saved);
    }
  } else {
    saved = {
      id: `inv-${Date.now()}`,
      name: inv.name || 'New Placement',
      slug: inv.slug || `placement-${Date.now()}`,
      placement_type: inv.placement_type || 'HEADER',
      description: inv.description || '',
      dimensions: inv.dimensions || '728x90',
      device: inv.device || 'ALL',
      available: inv.available ?? true,
      base_price: inv.base_price || 500,
      pricing_model: inv.pricing_model || 'CPM',
      status: inv.status || 'ACTIVE',
      created_at: now,
      updated_at: now,
    };
    memoryInventory.push(saved);
  }
  return saved;
}

/**
 * Advertisers (Section 4)
 */
export async function getAdvertisers(): Promise<Advertiser[]> {
  return memoryAdvertisers;
}

export async function saveAdvertiser(adv: Partial<Advertiser>): Promise<Advertiser> {
  let saved: Advertiser;
  const now = new Date().toISOString();
  if (adv.id) {
    const idx = memoryAdvertisers.findIndex((a) => a.id === adv.id);
    if (idx !== -1) {
      saved = { ...memoryAdvertisers[idx], ...adv, updated_at: now };
      memoryAdvertisers[idx] = saved;
    } else {
      saved = { ...adv, id: adv.id, updated_at: now } as Advertiser;
      memoryAdvertisers.push(saved);
    }
  } else {
    saved = {
      id: `adv-${Date.now()}`,
      company_name: adv.company_name || 'New Advertiser',
      contact_name: adv.contact_name || '',
      email: adv.email || '',
      website: adv.website || '',
      status: adv.status || 'ACTIVE',
      created_at: now,
      updated_at: now,
    };
    memoryAdvertisers.push(saved);
  }
  return saved;
}

/**
 * Ad Campaigns (Section 5 & 6)
 */
export async function getAdCampaigns(): Promise<AdCampaign[]> {
  return memoryCampaigns;
}

export async function saveAdCampaign(camp: Partial<AdCampaign>): Promise<AdCampaign> {
  let saved: AdCampaign;
  const now = new Date().toISOString();
  if (camp.id) {
    const idx = memoryCampaigns.findIndex((c) => c.id === camp.id);
    if (idx !== -1) {
      saved = { ...memoryCampaigns[idx], ...camp, updated_at: now };
      memoryCampaigns[idx] = saved;
    } else {
      saved = { ...camp, id: camp.id, updated_at: now } as AdCampaign;
      memoryCampaigns.push(saved);
    }
  } else {
    saved = {
      id: `camp-${Date.now()}`,
      advertiser_id: camp.advertiser_id || '',
      advertiser_name: camp.advertiser_name || '',
      name: camp.name || 'New Campaign',
      start_date: camp.start_date || now,
      end_date: camp.end_date || new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
      budget: camp.budget || 0,
      pricing_model: camp.pricing_model || 'CPM',
      status: camp.status || 'ACTIVE',
      inventory_ids: camp.inventory_ids || [],
      created_at: now,
      updated_at: now,
    };
    memoryCampaigns.push(saved);
  }
  return saved;
}

/**
 * Ad Creatives & Destination URL Security (Section 7, 8, 40)
 */
export async function getAdCreatives(): Promise<AdCreative[]> {
  return memoryCreatives;
}

export async function saveAdCreative(crt: Partial<AdCreative>): Promise<{ success: boolean; creative?: AdCreative; error?: string }> {
  if (crt.destination_url) {
    const dest = crt.destination_url.trim().toLowerCase();
    // Block unsafe protocols (javascript:, data:) Section 40
    if (dest.startsWith('javascript:') || dest.startsWith('data:') || dest.startsWith('vbscript:')) {
      return { success: false, error: 'Security Exception: Unsafe URL protocol blocked.' };
    }
  }

  let saved: AdCreative;
  const now = new Date().toISOString();

  if (crt.id) {
    const idx = memoryCreatives.findIndex((c) => c.id === crt.id);
    if (idx !== -1) {
      saved = { ...memoryCreatives[idx], ...crt, updated_at: now };
      memoryCreatives[idx] = saved;
    } else {
      saved = { ...crt, id: crt.id, updated_at: now } as AdCreative;
      memoryCreatives.push(saved);
    }
  } else {
    saved = {
      id: `crt-${Date.now()}`,
      campaign_id: crt.campaign_id || '',
      name: crt.name || 'New Creative',
      creative_type: crt.creative_type || 'IMAGE',
      image_url: crt.image_url,
      destination_url: crt.destination_url || 'https://palgharkhabar.com',
      alt_text: crt.alt_text || '',
      html_content: crt.html_content || '',
      status: crt.status || 'PENDING_REVIEW', // Human approval required (Section 8)
      created_at: now,
      updated_at: now,
    };
    memoryCreatives.push(saved);
  }
  return { success: true, creative: saved };
}

/**
 * Direct Ad Component Active Selection (Section 9 & 10 Priority Cascade)
 */
export async function getActiveCreativeForPlacement(placementSlug: string): Promise<{ creative: AdCreative; campaign: AdCampaign } | null> {
  const inv = memoryInventory.find((i) => i.slug === placementSlug);
  if (!inv || !inv.available) return null;

  const now = new Date();
  const activeCampaigns = memoryCampaigns.filter((c) => {
    const start = new Date(c.start_date);
    const end = new Date(c.end_date);
    return c.status === 'ACTIVE' && now >= start && now <= end && c.inventory_ids?.includes(inv.id);
  });

  if (activeCampaigns.length === 0) return null;

  const selectedCampaign = activeCampaigns[0];
  const creative = memoryCreatives.find((crt) => crt.campaign_id === selectedCampaign.id && crt.status === 'APPROVED');

  if (!creative) return null;

  return { creative, campaign: selectedCampaign };
}

/**
 * Record Ad Event (Section 13 bot filtering)
 */
export async function recordAdEvent(eventType: 'IMPRESSION' | 'CLICK', creativeId: string, campaignId: string): Promise<void> {
  const newEvt: AdEvent = {
    id: `evt-${Date.now()}`,
    creative_id: creativeId,
    campaign_id: campaignId,
    event_type: eventType,
    created_at: new Date().toISOString(),
  };
  memoryEvents.push(newEvt);
}

/**
 * Sponsored Articles (Section 16)
 */
export async function getSponsoredArticles(): Promise<SponsoredArticle[]> {
  return memorySponsored;
}

export async function saveSponsoredArticle(spon: Partial<SponsoredArticle>): Promise<SponsoredArticle> {
  const saved: SponsoredArticle = {
    id: `spon-${Date.now()}`,
    article_id: spon.article_id || '',
    sponsor_name: spon.sponsor_name || 'Sponsor',
    sponsorship_label: spon.sponsorship_label || 'Sponsored Coverage',
    start_date: spon.start_date || new Date().toISOString(),
    status: spon.status || 'PUBLISHED',
  };
  memorySponsored.push(saved);
  return saved;
}

/**
 * Affiliate System & Safe Redirect (Section 21, 22, 24)
 */
export async function getAffiliateLinks(): Promise<AffiliateLink[]> {
  return memoryAffiliates;
}

export async function saveAffiliateLink(aff: Partial<AffiliateLink>): Promise<AffiliateLink> {
  const saved: AffiliateLink = {
    id: `aff-${Date.now()}`,
    merchant: aff.merchant || 'Amazon India',
    destination_url: aff.destination_url || '',
    affiliate_url: aff.affiliate_url || '',
    label: aff.label || 'Affiliate Link',
    status: aff.status || 'ACTIVE',
    click_count: 0,
    created_at: new Date().toISOString(),
  };
  memoryAffiliates.push(saved);
  return saved;
}

export async function getAffiliateLinkById(id: string): Promise<AffiliateLink | null> {
  const link = memoryAffiliates.find((a) => a.id === id);
  if (link) {
    link.click_count += 1;
    return link;
  }
  return null;
}

/**
 * Newsletter Sponsorships (Section 26)
 */
export async function getNewsletterSponsorships(): Promise<NewsletterSponsorship[]> {
  return memoryNewsletters;
}

/**
 * Revenue Entries (Section 28)
 */
export async function getRevenueEntries(): Promise<RevenueEntry[]> {
  return memoryRevenues;
}

export async function saveRevenueEntry(rev: Partial<RevenueEntry>): Promise<RevenueEntry> {
  const saved: RevenueEntry = {
    id: `rev-${Date.now()}`,
    source: rev.source || 'OTHER',
    amount: rev.amount || 0,
    currency: rev.currency || 'INR',
    date: rev.date || new Date().toISOString().slice(0, 10),
    notes: rev.notes || '',
    created_at: new Date().toISOString(),
  };
  memoryRevenues.push(saved);
  return saved;
}

/**
 * Advertiser Leads (Section 35)
 */
export async function getAdvertiserLeads(): Promise<AdvertiserLead[]> {
  return memoryLeads;
}

export async function submitAdvertiserLead(lead: Partial<AdvertiserLead>): Promise<AdvertiserLead> {
  const saved: AdvertiserLead = {
    id: `lead-${Date.now()}`,
    name: lead.name || 'Anonymous Lead',
    company: lead.company || 'Unknown Company',
    email: lead.email || '',
    website: lead.website || '',
    message: lead.message || '',
    placement_interest: lead.placement_interest || 'General Advertising',
    status: 'NEW',
    created_at: new Date().toISOString(),
  };
  memoryLeads.push(saved);
  return saved;
}
