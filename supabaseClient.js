// supabaseClient.js
const SUPABASE_URL = "https://zdhkdoslqssfrrairaho.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpkaGtkb3NscXNzZnJyYWlyYWhvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1ODM4MzUsImV4cCI6MjA3ODE1OTgzNX0.Kv15tJERUF1HqsqZEiEXpvbIUIsNyxH4bfyeNxWXyZ0";

// Initialize Supabase client
const initSupabase = () => {
    try {
        // Create Supabase client
        const supabase = window.supabaseCreateClient(SUPABASE_URL, SUPABASE_KEY);

        // Add logging
        supabase.handleResponse = async (req, { data, error, status, statusText }) => {
            console.log('Supabase Request:', {
                method: req.method,
                url: req.url,
                status,
                statusText,
                error,
                data
            });
            return { data, error, status, statusText };
        };

        // Export the client
        window.supabase = supabase;
        console.log('Supabase client initialized successfully');
        return supabase;
    } catch (error) {
        console.error('Error initializing Supabase client:', error);
        throw error;
    }
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    initSupabase();
});

// Note: Do not export; this file is intended to be loaded as a regular script tag.
