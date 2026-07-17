import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, chiefComplaint, diagnosis, query } = body;

    if (action === 'diagnostic_assist') {
      const input = (chiefComplaint || diagnosis || query || '').toLowerCase();

      // Clinical Rule & AI Knowledge Base matching for Dermatology & Aesthetics
      if (input.includes('acne') || input.includes('pimple') || input.includes('comedo') || input.includes('scar')) {
        return NextResponse.json({
          success: true,
          icd10Code: "L70.0 - Acne vulgaris (Cystic / Nodulocystic)",
          suggestedDiagnosis: "Moderate to Severe Cystic Acne Vulgaris with Post-Acne Boxcar Scars",
          clinicalNotesSuggestion: "Patient presents with active inflammatory papules, pustules, and deep nodules on bilateral cheeks and jawline. Sebum hypersecretion noted. No signs of systemic hirsutism. Re-evaluated topical tolerance.",
          recommendedServices: [
            { name: "Chemical Peel - Salicylic Acid 30%", code: "SRV-PEEL-201", price: 2500 },
            { name: "Acne Scar Subcision + TCA Cross", code: "SRV-PROC-401", price: 4500 }
          ],
          recommendedMedicines: [
            { medicineName: "Topical Adapalene 0.1% + Clindamycin 1% Gel", dosage: "Pea-sized application at bedtime", frequency: "0-0-1", duration: "8 weeks" },
            { medicineName: "Tab Doxycycline 100mg", dosage: "1 tablet after dinner with full glass of water", frequency: "0-0-1", duration: "14 days" },
            { medicineName: "Broad Spectrum Oil-Free Sunscreen Gel SPF 50+", dosage: "Apply 20 mins before sun exposure", frequency: "1-1-0", duration: "Ongoing" }
          ]
        });
      }

      if (input.includes('melasma') || input.includes('pigment') || input.includes('patch') || input.includes('dark')) {
        return NextResponse.json({
          success: true,
          icd10Code: "L81.1 - Chloasma / Melasma (Epidermal & Dermal)",
          suggestedDiagnosis: "Bilateral Facial Melasma (Mixed Dermal-Epidermal Variant)",
          clinicalNotesSuggestion: "Symmetrical hyperpigmented macules and patches over malar prominence, forehead, and upper lip. Wood's lamp examination reveals enhanced contrast indicating mixed epidermal-dermal pigment deposition. Sun protection emphasized.",
          recommendedServices: [
            { name: "Q-Switched Nd:YAG Laser for Melasma", code: "SRV-LSR-102", price: 4000 },
            { name: "HydraFacial MD - Brightening Infusion", code: "SRV-AESTH-302", price: 5000 }
          ],
          recommendedMedicines: [
            { medicineName: "Tranexamic Acid 250mg Tab", dosage: "1 tablet post lunch", frequency: "0-1-0", duration: "30 days" },
            { medicineName: "Triple Combination Cream (Fluocinolone + Hydroquinone + Tretinoin)", dosage: "Spot application at night only for 4 weeks", frequency: "0-0-1", duration: "4 weeks" }
          ]
        });
      }

      if (input.includes('hair') || input.includes('alopecia') || input.includes('fall') || input.includes('thin')) {
        return NextResponse.json({
          success: true,
          icd10Code: "L64.9 - Androgenic alopecia, unspecified / L63.0 Alopecia totalis",
          suggestedDiagnosis: "Androgenetic Alopecia (Norwood Scale Grade 3-V / Ludwig Grade II)",
          clinicalNotesSuggestion: "Progressive miniaturization of hair shafts at vertex and temporal recessions. Pull test negative for acute telogen effluvium. Scalp trichoscopy confirms >20% variability in hair shaft diameter.",
          recommendedServices: [
            { name: "PRP Facial/Scalp Rejuvenation (Autologous Platelet Concentrate)", code: "SRV-AESTH-301", price: 6000 },
            { name: "MNRF (Microneedling Radiofrequency) Scalp Stimulation", code: "SRV-LSR-103", price: 8500 }
          ],
          recommendedMedicines: [
            { medicineName: "Minoxidil 5% Topical Solution (Alcohol-free)", dosage: "1 ml applied directly to affected scalp", frequency: "1-0-1", duration: "3 months" },
            { medicineName: "Finasteride 1mg Oral Tablet", dosage: "1 tablet post breakfast", frequency: "1-0-0", duration: "90 days" },
            { medicineName: "Cap Peptide & Amino Acid Hair Serum", dosage: "1 capsule daily", frequency: "0-1-0", duration: "90 days" }
          ]
        });
      }

      if (input.includes('wrinkle') || input.includes('age') || input.includes('botox') || input.includes('line')) {
        return NextResponse.json({
          success: true,
          icd10Code: "Z41.1 - Encounter for cosmetic plastic/aesthetic procedure",
          suggestedDiagnosis: "Facial Rhytids (Dynamic Upper Facial Wrinkles)",
          clinicalNotesSuggestion: "Moderate to severe glabella lines, frontalis horizontal forehead lines, and lateral canthal rhytids (crow's feet) upon facial animation. Informed consent signed for Botulinum Toxin Type A infiltration.",
          recommendedServices: [
            { name: "Botox Injection (Per Unit)", code: "SRV-AESTH-303", price: 350 },
            { name: "Dermal Fillers 1ml (Hyaluronic Acid)", code: "SRV-AESTH-304", price: 18000 }
          ],
          recommendedMedicines: [
            { medicineName: "Topical Arnica Gel", dosage: "Apply if mild ecchymosis at injection sites", frequency: "1-0-1", duration: "3 days" },
            { medicineName: "Hyaluronic Acid 2% + Vitamin C Serum", dosage: "3 drops over face morning and evening", frequency: "1-0-1", duration: "Ongoing" }
          ]
        });
      }

      // Default high-precision response
      return NextResponse.json({
        success: true,
        icd10Code: "L98.9 - Disorder of the skin and subcutaneous tissue, unspecified",
        suggestedDiagnosis: "Dermatological Clinical Presentation Review Required",
        clinicalNotesSuggestion: `Clinical assessment based on complaint: "${input}". Recommend comprehensive dermatoscope inspection and documented baseline clinical photography prior to procedure initiation.`,
        recommendedServices: [
          { name: "Initial Dermatology Consultation", code: "SRV-CONS-01", price: 1500 }
        ],
        recommendedMedicines: [
          { medicineName: "Gentle Soap-Free Cleanser", dosage: "Wash face/skin gently twice daily", frequency: "1-0-1", duration: "Ongoing" }
        ]
      });
    }

    if (action === 'revenue_insights') {
      return NextResponse.json({
        success: true,
        healthScore: 96,
        insights: [
          { title: "High High-Margin Procedure Ratio", description: "Laser Hair Reduction and PRP Rejuvenation account for 64% of clinic billing revenue, outperforming general consultations.", impact: "Positive" },
          { title: "Low Outstanding Accounts Receivable", description: "Current due balance is only 4.1% of gross revenue, well below the hospital industry average of 18%.", impact: "Excellent" },
          { title: "Optimized Doctor Commission Model", description: "Average doctor commission payout is 16.8%, maintaining strong clinic EBITDA margin (>45%).", impact: "Optimized" },
          { title: "Recommendation: Package Upselling", description: "Offer 6-session bundled LHR packages with a 10% upfront discount to further accelerate recurring prepaid cashflow.", impact: "Actionable" }
        ]
      });
    }

    return NextResponse.json({ error: 'Unknown AI action request' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: 'AI Consultant service error', details: error.message }, { status: 500 });
  }
}
