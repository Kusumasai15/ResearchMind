import type { ResearchDocument } from '../types/research';
import { computeContentHash } from '../utils/chunking';

function makeSample(
  id: string,
  title: string,
  fileName: string,
  authors: string,
  category: string,
  fileSizeBytes: number,
  uploadedAt: string,
  rawPages: string[]
): ResearchDocument {
  const pages = rawPages.map((text, idx) => ({
    pageNumber: idx + 1,
    text,
    wordCount: text.split(/\s+/).filter(Boolean).length,
  }));
  return {
    id,
    title,
    fileName,
    authors,
    category,
    fileSizeBytes,
    uploadedAt,
    pageCount: pages.length,
    status: 'completed',
    contentHash: computeContentHash(title, pages),
    pages,
    isSample: true,
    hasPdfBlob: false,
  };
}

export const SAMPLE_RESEARCH_DOCUMENTS: ResearchDocument[] = [
  makeSample(
    'sample-rag-clinical-2025',
    'Sparse-Dense Hybrid Retrieval for Grounded Biomedical Question Answering',
    'sparse_dense_biomedical_rag.pdf',
    'E. Vance, K. Takahashi, M. Lindholm',
    'Information Retrieval & NLP',
    1482900,
    '2026-11-18T10:15:00.000Z',
    [
      'Sparse-Dense Hybrid Retrieval for Grounded Biomedical Question Answering\n\nAbstract: Large language models frequently hallucinate clinical dosages and rare disease associations when answering open-domain medical questions without external grounding. We introduce BioHybrid-RAG, a two-stage retrieval-augmented generation architecture combining BM25 lexical matching with domain-adapted dense bi-encoder embeddings and cross-encoder reranking. Evaluated on BioASQ-11b and PubMedQA, BioHybrid-RAG improves exact-match citation precision by 11.4 percentage points over dense-only retrieval while lowering end-to-end token consumption by 28%.',
      '1. Introduction & Problem Statement\nBiomedical literature expands by over 1.2 million indexed articles annually. Dense vector retrievers trained on general web corpora often compress rare lexical identifiers—such as gene symbols (BRCA1, TP53), ICD-11 diagnostic codes, and chemical assays—into overlapping embedding neighborhoods. Consequently, parametric language models rely on stale pretraining priors, generating plausible-sounding yet unverified citations.\n\n2. Research Objective\nOur objective is to maximize factual grounding and verifiable page-level provenance in clinical QA under strict inference latency and token-budget constraints.',
      '3. Methodology & Algorithms\nBioHybrid-RAG executes three sequential stages: (1) Parallel candidate generation retrieving top-50 passages from a BM25 inverted index and top-50 passages from a contrastive BioLinkBERT bi-encoder; (2) Reciprocal Rank Fusion (RRF, k=60) to merge lexical and semantic candidates; and (3) a lightweight 110M-parameter MiniLM cross-encoder reranker selecting the top-5 passages within a 2,400-token context window.\n\n4. Datasets\nWe evaluate across three public benchmarks: BioASQ-11b (4,721 factoid and list questions), PubMedQA-labeled (1,000 expert-annotated yes/no/maybe clinical questions), and a curated MedCitation-500 audit set verifying verbatim span alignment.',
      '5. Experimental Results\nOn BioASQ-11b, BioHybrid-RAG reaches 81.6% macro-F1 compared to 70.2% for Contriever-only RAG and 74.8% for BM25-only baselines. On PubMedQA, accuracy improves to 79.4% (+5.1% over zero-shot prompting). Citation audit precision reaches 94.2%, demonstrating that lexical fusion preserves rare entity boundaries.\n\n6. Limitations & Future Scope\nFirst, our corpus covers exclusively English-language PubMed abstracts and excludes full-text clinical tables and supplemental PDFs. Second, cross-encoder reranking introduces a 180ms tail latency penalty on CPU-only deployments. Future work should investigate table-aware multimodal parsing, multilingual clinical normalization, and adaptive retrieval gating that skips retrieval for definitional queries.',
    ]
  ),
  makeSample(
    'sample-long-context-sci-2025',
    'Hierarchical Section-Aware Attention for Long-Context Scientific Document Understanding',
    'hierarchical_section_attention_2025.pdf',
    'R. Subramanian, L. Chen',
    'Document Intelligence',
    2194400,
    '2026-11-24T14:30:00.000Z',
    [
      'Hierarchical Section-Aware Attention for Long-Context Scientific Document Understanding\n\nAbstract: Processing full-length scholarly monographs (20 to 80 pages) with quadratic self-attention incurs prohibitive memory and API costs. We propose SectFormer, a hierarchical sparse-attention architecture that segments PDFs along structural section boundaries and routes cross-section dependencies via learned section-summary tokens. Across Qasper and LongScienceQA, SectFormer matches full 128k-token dense attention accuracy (within 0.7 F1) while reducing input tokens by 64%.',
      '1. Problem Statement & Motivation\nStandard sliding-window chunking disrupts logical arguments spanning multi-page proofs, methodology derivations, and appendix ablation tables. Conversely, feeding entire unpruned manuscripts into frontier LLMs wastes compute on boilerplate acknowledgments and reference lists.\n\n2. Methodology & Architecture\nSectFormer introduces a two-tier pipeline: (a) layout-aware PDF block extraction grouping text by heading hierarchy and preserving 1-indexed page boundaries; (b) local intra-section bidirectional attention paired with global cross-section pooling tokens representing Abstract, Methodology, Results, and Limitations.',
      '3. Datasets & Algorithms\nExperiments use Qasper (5,049 NLP paper questions requiring evidence across sections) and LongScienceQA (1,800 full-text arXiv physics and computer science papers averaging 34 pages). We compare SectFormer against Sliding-Window RAG, Longformer-4096, and Full-Context FlashAttention-2 baselines using AdamW (lr=2e-5) and cosine decay.\n\n4. Performance Results\nSectFormer achieves 68.9% answer F1 on Qasper (vs. 63.1% for naive chunking and 69.4% for full-context dense attention) and 74.2% evidence-page recall, using an average of 3,100 input tokens per query compared to 18,400 tokens for naive full-paper prompts.',
      '5. Limitations & Future Research Directions\nSectFormer assumes cleanly extractable heading hierarchies; scanned archival PDFs with OCR errors degrade section segmentation accuracy by 14.3%. Additionally, multi-document cross-paper reasoning was not evaluated in our single-paper training regime. Future work should explore joint multi-paper graph indexing and uncertainty-calibrated abstention when retrieved sections contain conflicting experimental protocols.',
    ]
  ),
  makeSample(
    'sample-carbon-training-2026',
    'Carbon-Aware Elastic Scheduling for Distributed Foundation Model Pretraining',
    'carbon_aware_distributed_training.pdf',
    'S. Lindqvist, D. Okafor, A. Morales',
    'Sustainable AI Systems',
    1835200,
    '2026-12-01T09:00:00.000Z',
    [
      'Carbon-Aware Elastic Scheduling for Distributed Foundation Model Pretraining\n\nAbstract: Training multi-billion parameter neural networks concentrates power draw on regional grids with volatile renewable availability. We present EcoPulse, an elastic pipeline-parallel scheduler that checkpoints and migrates micro-batches across low-carbon compute zones using marginal grid-intensity forecasts. Over 14-day continuous training runs of 7B-parameter language models, EcoPulse lowers operational CO2e emissions by 33.8% with only a 4.1% wall-clock throughput overhead.',
      '1. Research Objective & Problem Statement\nExisting distributed training orchestrators optimize exclusively for hardware FLOPs utilization (MFU) and static spot-instance pricing, ignoring spatial and temporal carbon intensity swings exceeding 400 gCO2eq/kWh. Naive pause-and-resume policies stall convergence and incur high inter-region checkpoint transfer bandwidth.\n\n2. Methodology & Algorithms\nEcoPulse models cluster scheduling as a constrained Markov Decision Process solved via a lightweight linear-programming lookahead controller. It combines asynchronous activation checkpoint compression (FP8 quantized optimizer states) with elastic ZeRO-3 worker scaling across 64 to 256 H100 GPUs.',
      '3. Datasets & Experimental Setup\nSimulations and live cluster validations combine 12 months of hourly marginal emissions traces from WattTime (CAISO, ERCOT, PJM, and NordPool regions) with the SlimPajama-627B pretraining corpus across 3B and 7B decoder-only transformer configurations.\n\n4. Results\nEcoPulse achieves 33.8% average carbon reduction in mixed-grid tests and 41.2% when paired with 6-hour deferred burst windows, maintaining identical validation perplexity (11.42 vs 11.40) and reducing inter-region checkpoint egress by 58% via delta compression.',
      '5. Limitations & Future Scope\nOur evaluation relies on 24-hour day-ahead carbon forecasts whose accuracy drops during unscheduled grid congestion events. Furthermore, EcoPulse was not benchmarked on inference-serving workloads or heterogeneous accelerator clusters (e.g., mixed GPU/TPU topologies). Future directions include coupling carbon-aware training with retrieval-augmented smaller models to shrink total lifecycle compute footprints.',
    ]
  ),
];
