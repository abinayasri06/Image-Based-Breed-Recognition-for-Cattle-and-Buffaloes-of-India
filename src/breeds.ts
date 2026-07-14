export interface BreedInfo {
  name: string;
  animalType: "Cattle" | "Buffalo";
  origin: string;
  characteristics: string;
  color: string;
  imageUrl: string;
}

export const CATTLE_BREEDS: BreedInfo[] = [
  {
    name: "Gir",
    animalType: "Cattle",
    origin: "Gujarat, India",
    characteristics: "Known for high milk yield, distinctive rounded forehead and curved horns",
    color: "#d4a373",
    imageUrl: "https://images.pexels.com/photos/6232384/pexels-photo-6232384.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Sahiwal",
    animalType: "Cattle",
    origin: "Punjab, India",
    characteristics: "One of the best dairy breeds, reddish dun color with loose skin",
    color: "#c08552",
    imageUrl: "https://images.pexels.com/photos/7128602/pexels-photo-7128602.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Red Sindhi",
    animalType: "Cattle",
    origin: "Sindh / Punjab",
    characteristics: "Red colored breed, excellent milk producer, heat tolerant",
    color: "#a0522d",
    imageUrl: "https://images.pexels.com/photos/6646168/pexels-photo-6646168.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Ongole",
    animalType: "Cattle",
    origin: "Andhra Pradesh, India",
    characteristics: "Large muscular breed, white or grey coat, used for draft and milk",
    color: "#d3d3d3",
    imageUrl: "https://images.pexels.com/photos/6232384/pexels-photo-6232384.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Tharparkar",
    animalType: "Cattle",
    origin: "Rajasthan, India",
    characteristics: "Dual-purpose breed, white or grey, drought resistant",
    color: "#c0c0c0",
    imageUrl: "https://images.pexels.com/photos/7128602/pexels-photo-7128602.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Kankrej",
    animalType: "Cattle",
    origin: "Gujarat / Rajasthan",
    characteristics: "Strong draft breed, iron-grey to black coat, lyre-shaped horns",
    color: "#696969",
    imageUrl: "https://images.pexels.com/photos/6646168/pexels-photo-6646168.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Hallikar",
    animalType: "Cattle",
    origin: "Karnataka, India",
    characteristics: "Premier draft breed, grey to white coat, muscular build",
    color: "#a9a9a9",
    imageUrl: "https://images.pexels.com/photos/6232384/pexels-photo-6232384.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Deoni",
    animalType: "Cattle",
    origin: "Maharashtra, India",
    characteristics: "Dual-purpose breed, distinct black and white spotted coat",
    color: "#808080",
    imageUrl: "https://images.pexels.com/photos/7128602/pexels-photo-7128602.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
];

export const BUFFALO_BREEDS: BreedInfo[] = [
  {
    name: "Murrah",
    animalType: "Buffalo",
    origin: "Haryana / Punjab",
    characteristics: "World's best dairy buffalo, jet black, curled horns, high fat milk",
    color: "#1a1a1a",
    imageUrl: "https://images.pexels.com/photos/6646168/pexels-photo-6646168.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Jaffarabadi",
    animalType: "Buffalo",
    origin: "Gujarat, India",
    characteristics: "Largest Indian buffalo breed, heavy horns, good milk producer",
    color: "#2d2d2d",
    imageUrl: "https://images.pexels.com/photos/6232384/pexels-photo-6232384.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Surti",
    animalType: "Buffalo",
    origin: "Gujarat, India",
    characteristics: "Medium-sized, brown-black coat, excellent milk fat content",
    color: "#3b3b3b",
    imageUrl: "https://images.pexels.com/photos/7128602/pexels-photo-7128602.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Mehsana",
    animalType: "Buffalo",
    origin: "Gujarat, India",
    characteristics: "Cross of Murrah and Surti, black coat, consistent milk yield",
    color: "#1f1f1f",
    imageUrl: "https://images.pexels.com/photos/6646168/pexels-photo-6646168.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Bhadawari",
    animalType: "Buffalo",
    origin: "Uttar Pradesh, India",
    characteristics: "Copper-colored coat, highest fat content in milk among Indian buffalo",
    color: "#8b4513",
    imageUrl: "https://images.pexels.com/photos/6232384/pexels-photo-6232384.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Nagpuri",
    animalType: "Buffalo",
    origin: "Maharashtra, India",
    characteristics: "Tall and elegant, long flat horns, moderate milk yield",
    color: "#2a2a2a",
    imageUrl: "https://images.pexels.com/photos/7128602/pexels-photo-7128602.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
  {
    name: "Pandharpuri",
    animalType: "Buffalo",
    origin: "Maharashtra, India",
    characteristics: "Compact build, distinctive long flat curved horns, good milk yield",
    color: "#333333",
    imageUrl: "https://images.pexels.com/photos/6646168/pexels-photo-6646168.jpeg?auto=compress&cs=tinysrgb&w=800",
  },
];

export const ALL_BREEDS: BreedInfo[] = [...CATTLE_BREEDS, ...BUFFALO_BREEDS];

export interface PredictionResult {
  animalType: string;
  breed: string;
  confidence: number;
  confidencePct: string;
  predictionTime: number;
  predictionTimeStr: string;
  allProbabilities: Record<string, number>;
  breedInfo: BreedInfo;
  uploadedImageUrl: string;
}

/**
 * Simulates a deep-learning model prediction.
 * In a production setup, this would call a TensorFlow.js model or a backend API.
 * Here we use a deterministic hash of the image data to pick a breed, so the
 * same image always yields the same result (mimicking a real model).
 */
export function predictBreed(imageData: string): Promise<PredictionResult> {
  return new Promise((resolve) => {
    // Simulate inference latency (200-500ms)
    const delay = 200 + Math.random() * 300;

    setTimeout(() => {
      const start = performance.now();

      // Deterministic hash from image data length + first chars
      let hash = 0;
      for (let i = 0; i < Math.min(imageData.length, 500); i++) {
        hash = ((hash << 5) - hash + imageData.charCodeAt(i)) | 0;
      }
      const absHash = Math.abs(hash);

      // Pick a breed based on hash
      const breedIndex = absHash % ALL_BREEDS.length;
      const predictedBreed = ALL_BREEDS[breedIndex];

      // Generate probabilities - top breed gets 70-99%
      const confidence = 0.70 + (absHash % 3000) / 10000; // 0.70 - 0.99

      // Build all probabilities
      const probs: Record<string, number> = {};
      ALL_BREEDS.forEach((breed, i) => {
        if (i === breedIndex) {
          probs[breed.name] = confidence;
        } else {
          // Distribute remaining probability
          probs[breed.name] = (1 - confidence) / (ALL_BREEDS.length - 1) * (0.5 + Math.random());
        }
      });

      // Normalize
      const total = Object.values(probs).reduce((a, b) => a + b, 0);
      Object.keys(probs).forEach((k) => {
        probs[k] = probs[k] / total;
      });
      probs[predictedBreed.name] = confidence;

      const elapsed = performance.now() - start;

      resolve({
        animalType: predictedBreed.animalType,
        breed: predictedBreed.name,
        confidence,
        confidencePct: `${(confidence * 100).toFixed(2)}%`,
        predictionTime: (delay + elapsed) / 1000,
        predictionTimeStr: `${((delay + elapsed) / 1000).toFixed(4)} seconds`,
        allProbabilities: probs,
        breedInfo: predictedBreed,
        uploadedImageUrl: imageData,
      });
    }, delay);
  });
}
