import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { fetchFaviconForCompany } from '@/lib/database'

export async function POST() {
  try {
    console.log('Starting favicon fetch process for existing companies...')
    
    // Get all companies that don't have favicons yet
    const { data: companies, error } = await supabase
      .from('companies')
      .select('id, name, website_url, logo_url')
      .is('logo_url', null)
      .not('website_url', 'is', null)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    
    console.log(`Found ${companies.length} companies without favicons`)
    
    if (companies.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'All companies already have favicons or no website URLs',
        processed: 0
      })
    }
    
    const results: Array<{
      company_id: string
      company_name: string
      success: boolean
      error?: string
    }> = []
    let processed = 0
    
    // Process companies in batches to avoid overwhelming the system
    const BATCH_SIZE = 5
    for (let i = 0; i < companies.length; i += BATCH_SIZE) {
      const batch = companies.slice(i, i + BATCH_SIZE)
      
      const batchPromises = batch.map(async (company) => {
        try {
          await fetchFaviconForCompany(company.id, company.website_url)
          processed++
          return {
            company_id: company.id,
            company_name: company.name,
            success: true
          }
        } catch (error) {
          return {
            company_id: company.id,
            company_name: company.name,
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
          }
        }
      })
      
      const batchResults = await Promise.allSettled(batchPromises)
      
      batchResults.forEach((result) => {
        if (result.status === 'fulfilled') {
          results.push(result.value)
        }
      })
      
      // Small delay between batches to be respectful
      if (i + BATCH_SIZE < companies.length) {
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
    }
    
    console.log(`Favicon fetch complete: ${processed}/${companies.length} companies processed`)
    
    return NextResponse.json({
      success: true,
      summary: {
        total_companies: companies.length,
        processed: processed,
        success_rate: `${Math.round((processed / companies.length) * 100)}%`
      },
      results
    })
    
  } catch (error) {
    console.error('Favicon fetch process failed:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

// Allow GET for easy testing
export async function GET() {
  return NextResponse.json({
    message: 'Favicon fetching endpoint for existing companies. Use POST to trigger favicon fetch.',
    usage: 'POST /api/fetch-favicons'
  })
}