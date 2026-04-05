import type { ExtractionResult } from '@/types/conversion'

/**
 * Mock Claude extraction result for the expense report source + QuickBooks example.
 * This represents what Claude would return for tests/fixtures/source-expense-report.csv
 * formatted to match tests/fixtures/example-quickbooks-expense.csv
 */
export const MOCK_EXPENSE_EXTRACTION: ExtractionResult = {
  columns: ['Date', 'Payee', 'Category', 'Amount', 'Department', 'Notes', 'Has Receipt'],
  rows: [
    {
      Date: { value: '2024-03-14', confidence: 'HIGH', sourceRegion: 'Row 1: "3/14/2024"' },
      Payee: { value: 'John Smith', confidence: 'HIGH', sourceRegion: 'Row 1: "John Smith"' },
      Category: { value: 'Meals', confidence: 'MEDIUM', sourceRegion: 'Row 1: "Client lunch at Olive Garden"', reasoning: 'Inferred Meals from "Client lunch"' },
      Amount: { value: '$87.50', confidence: 'HIGH', sourceRegion: 'Row 1: "$87.50"' },
      Department: { value: 'Finance', confidence: 'HIGH', sourceRegion: 'Row 1: "Finance"' },
      Notes: { value: 'Client lunch at Olive Garden', confidence: 'HIGH', sourceRegion: 'Row 1: "Client lunch at Olive Garden"' },
      'Has Receipt': { value: 'Yes', confidence: 'HIGH', sourceRegion: 'Row 1: "Y"' },
    },
    {
      Date: { value: '2024-03-15', confidence: 'HIGH', sourceRegion: 'Row 2: "3/15/2024"' },
      Payee: { value: 'John Smith', confidence: 'HIGH', sourceRegion: 'Row 2: "John Smith"' },
      Category: { value: 'Travel', confidence: 'MEDIUM', sourceRegion: 'Row 2: "Uber to airport"', reasoning: 'Inferred Travel from "Uber to airport"' },
      Amount: { value: '$42.00', confidence: 'HIGH', sourceRegion: 'Row 2: "$42.00"' },
      Department: { value: 'Finance', confidence: 'HIGH', sourceRegion: 'Row 2: "Finance"' },
      Notes: { value: 'Uber to airport', confidence: 'HIGH', sourceRegion: 'Row 2: "Uber to airport"' },
      'Has Receipt': { value: 'Yes', confidence: 'HIGH', sourceRegion: 'Row 2: "Y"' },
    },
    {
      Date: { value: '2024-03-14', confidence: 'HIGH', sourceRegion: 'Row 3: "3/14/2024"' },
      Payee: { value: 'Sarah Johnson', confidence: 'HIGH', sourceRegion: 'Row 3: "Sarah Johnson"' },
      Category: { value: 'Advertising', confidence: 'LOW', sourceRegion: 'Row 3: "Facebook ad spend - Q1 campaign"', reasoning: 'Category unclear, could be Marketing or Advertising' },
      Amount: { value: '$1,250.00', confidence: 'HIGH', sourceRegion: 'Row 3: "$1250.00"' },
      Department: { value: 'Marketing', confidence: 'HIGH', sourceRegion: 'Row 3: "Marketing"' },
      Notes: { value: 'Facebook ad spend - Q1 campaign', confidence: 'HIGH', sourceRegion: 'Row 3: "Facebook ad spend - Q1 campaign"' },
      'Has Receipt': { value: 'No', confidence: 'HIGH', sourceRegion: 'Row 3: "N"' },
    },
    {
      Date: { value: '2024-03-16', confidence: 'HIGH', sourceRegion: 'Row 4: "3/16/2024"' },
      Payee: { value: 'Sarah Johnson', confidence: 'HIGH', sourceRegion: 'Row 4: "Sarah Johnson"' },
      Category: { value: 'Training', confidence: 'MEDIUM', sourceRegion: 'Row 4: "Conference registration - MarketingConf"', reasoning: 'Inferred Training from "Conference registration"' },
      Amount: { value: '$599.99', confidence: 'HIGH', sourceRegion: 'Row 4: "$599.99"' },
      Department: { value: 'Marketing', confidence: 'HIGH', sourceRegion: 'Row 4: "Marketing"' },
      Notes: { value: 'Conference registration - MarketingConf', confidence: 'HIGH', sourceRegion: 'Row 4: description' },
      'Has Receipt': { value: 'Yes', confidence: 'HIGH', sourceRegion: 'Row 4: "Y"' },
    },
    {
      Date: { value: '2024-03-14', confidence: 'HIGH', sourceRegion: 'Row 5: "3/14/2024"' },
      Payee: { value: 'Mike Chen', confidence: 'HIGH', sourceRegion: 'Row 5: "Mike Chen"' },
      Category: { value: 'Technology', confidence: 'MEDIUM', sourceRegion: 'Row 5: "AWS hosting overage"', reasoning: 'Inferred Technology from "AWS hosting"' },
      Amount: { value: '$340.00', confidence: 'HIGH', sourceRegion: 'Row 5: "$340.00"' },
      Department: { value: 'Engineering', confidence: 'HIGH', sourceRegion: 'Row 5: "Engineering"' },
      Notes: { value: 'AWS hosting overage', confidence: 'HIGH', sourceRegion: 'Row 5: description' },
      'Has Receipt': { value: 'No', confidence: 'HIGH', sourceRegion: 'Row 5: "N"' },
    },
  ],
  summary: {
    totalRows: 5,
    highConfidence: 30,
    mediumConfidence: 4,
    lowConfidence: 1,
    emptyFields: 0,
  },
}

/**
 * Mock Claude extraction result for the vendor list source + clean vendor example.
 */
export const MOCK_VENDOR_EXTRACTION: ExtractionResult = {
  columns: ['Vendor ID', 'Vendor Name', 'Contact Name', 'Phone', 'Email', 'City', 'State'],
  rows: [
    {
      'Vendor ID': { value: 'V-001', confidence: 'HIGH', sourceRegion: '"V-001"' },
      'Vendor Name': { value: 'Acme Supply Co.', confidence: 'HIGH', sourceRegion: '"Acme Supply Co."' },
      'Contact Name': { value: 'Bob Roberts', confidence: 'HIGH', sourceRegion: '"Bob Roberts"' },
      Phone: { value: '(555) 123-4567', confidence: 'HIGH', sourceRegion: '"(555) 123-4567"' },
      Email: { value: 'bob@acmesupply.com', confidence: 'HIGH', sourceRegion: '"bob@acmesupply.com"' },
      City: { value: 'Portland', confidence: 'HIGH', sourceRegion: '"Portland, OR"' },
      State: { value: 'OR', confidence: 'HIGH', sourceRegion: '"Portland, OR"' },
    },
    {
      'Vendor ID': { value: 'V-002', confidence: 'HIGH', sourceRegion: '"V-002"' },
      'Vendor Name': { value: 'Global Materials Inc', confidence: 'HIGH', sourceRegion: '"Global Materials Inc"' },
      'Contact Name': { value: 'Jane Wilson', confidence: 'MEDIUM', sourceRegion: '"JANE WILSON"', reasoning: 'Normalized casing from all-caps' },
      Phone: { value: '(555) 234-5678', confidence: 'MEDIUM', sourceRegion: '"555.234.5678"', reasoning: 'Reformatted phone number' },
      Email: { value: 'jane.wilson@globalmat.com', confidence: 'HIGH', sourceRegion: '"jane.wilson@globalmat.com"' },
      City: { value: 'Seattle', confidence: 'HIGH', sourceRegion: '"Seattle WA"' },
      State: { value: 'WA', confidence: 'HIGH', sourceRegion: '"Seattle WA"' },
    },
    {
      'Vendor ID': { value: 'V-003', confidence: 'HIGH', sourceRegion: '"V-003"' },
      'Vendor Name': { value: 'TechParts LLC', confidence: 'HIGH', sourceRegion: '"TechParts LLC"' },
      'Contact Name': { value: '', confidence: 'EMPTY', sourceRegion: 'Empty field in source' },
      Phone: { value: '(555) 345-6789', confidence: 'MEDIUM', sourceRegion: '"5553456789"', reasoning: 'Reformatted 10-digit number' },
      Email: { value: 'info@techparts.io', confidence: 'HIGH', sourceRegion: '"info@techparts.io"' },
      City: { value: 'San Francisco', confidence: 'HIGH', sourceRegion: '"San Francisco, CA"' },
      State: { value: 'CA', confidence: 'HIGH', sourceRegion: '"San Francisco, CA"' },
    },
  ],
  summary: {
    totalRows: 3,
    highConfidence: 16,
    mediumConfidence: 3,
    lowConfidence: 0,
    emptyFields: 1,
  },
}
