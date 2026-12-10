export type UserRole = 'farmer' | 'factory' | 'admin' | 'analyst';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  organization?: string;
  avatar_url?: string;
  is_verified?: boolean;
  profile?: Record<string, any>;
}

export interface Crop {
  id: number;
  name: string;
  name_ar: string;
  category: string;
  standard_unit: string;
  avg_market_price: number;
  shelf_life_days?: number;
  description?: string;
}

export interface CropListing {
  id: number;
  title: string;
  crop_id: number;
  crop_name: string;
  crop_category?: string;
  variety?: string;
  quantity_tons: number;
  min_order_tons?: number;
  price_per_ton: number;
  quality_grade: string;
  harvest_date?: string;
  available_date?: string;
  location: string;
  latitude?: number;
  longitude?: number;
  status: 'active' | 'reserved' | 'sold' | 'expired';
  image_url?: string;
  notes?: string;
  farmer_name?: string;
  farmer_rating?: number;
  created_at: string;
}

export interface FactoryRequest {
  id: number;
  title: string;
  crop_id: number;
  crop_name: string;
  required_quantity_tons: number;
  max_budget_per_ton: number;
  min_quality_grade: string;
  delivery_deadline?: string;
  delivery_location: string;
  status: 'open' | 'matched' | 'fulfilled' | 'cancelled';
  notes?: string;
  matches_count?: number;
  created_at: string;
}

export interface MatchScoreBreakdown {
  crop?: number;
  quantity: number;
  quality: number;
  price: number;
  distance: number;
  date: number;
  distance_km: number;
}

export interface Match {
  match_id: number;
  overall_score: number;
  crop_name?: string;
  breakdown?: MatchScoreBreakdown;
  scores?: MatchScoreBreakdown;
  reasons: string[];
  status: 'proposed' | 'viewed' | 'accepted' | 'rejected' | 'converted_to_order';
  listing_id?: number;
  listing_title?: string;
  request_id?: number;
  request_title?: string;
  required_quantity_tons?: number;
  available_quantity_tons?: number;
  max_budget_per_ton?: number;
  price_per_ton?: number;
  quality_grade?: string;
  farmer_id?: number;
  farmer_name?: string;
  factory_name?: string;
  factory_region?: string;
  farmer?: any;
  factory?: any;
  image_url?: string;
  created_at: string;
}

export interface Order {
  id: number;
  crop_name: string;
  farmer_name: string;
  factory_name: string;
  agreed_quantity_tons: number;
  agreed_price_per_ton: number;
  total_amount: number;
  payment_status: 'pending' | 'escrowed' | 'released' | 'refunded';
  delivery_status: 'scheduled' | 'in_transit' | 'delivered' | 'inspected' | 'completed' | 'cancelled';
  tracking_code: string;
  created_at: string;
  delivery_info?: {
    carrier: string;
    current_status: string;
    estimated_arrival?: string;
    driver_phone?: string;
    checkpoints: Array<{
      status: string;
      timestamp: string;
      location: string;
      note: string;
    }>;
  };
}

export interface DatasetItem {
  id: number;
  original_name: string;
  file_format: string;
  file_size_bytes: number;
  row_count: number;
  column_count: number;
  created_at: string;
  uploader?: string;
}

export interface DatasetDetails extends DatasetItem {
  preview_data: Array<Record<string, any>>;
  columns: Array<{
    name: string;
    detected_type: 'numeric' | 'categorical' | 'datetime' | 'text' | 'boolean';
    missing_count: number;
    missing_pct: number;
    unique_count: number;
    outliers_count: number;
    sample_values: string[];
    min?: number;
    max?: number;
    mean?: number;
    median?: number;
    std?: number;
    skewness?: number;
  }>;
  quality_metrics: {
    quality_score: number;
    completeness_pct: number;
    duplicates: number;
    missing_cells: number;
    outliers: Record<string, any>;
  };
  correlations?: {
    top_pairs: Array<{
      col1: string;
      col2: string;
      correlation: number;
      relationship: string;
    }>;
    matrix: Record<string, Record<string, number>>;
  };
  insights: string[];
  suggested_charts: Array<{
    title: string;
    chart_type: string;
    x_axis: string;
    y_axis?: string;
    aggregation: string;
    description: string;
  }>;
}
