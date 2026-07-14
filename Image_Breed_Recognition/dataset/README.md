# Dataset Folder

Place images of each Indian cattle and buffalo breed in their respective sub-folders.

## Structure

```
dataset/
├── cattle/
│   ├── Gir/           ← place Gir cattle images here
│   ├── Sahiwal/
│   ├── RedSindhi/
│   ├── Ongole/
│   ├── Tharparkar/
│   ├── Kankrej/
│   ├── Hallikar/
│   └── Deoni/
└── buffalo/
    ├── Murrah/        ← place Murrah buffalo images here
    ├── Jaffarabadi/
    ├── Surti/
    ├── Mehsana/
    ├── Bhadawari/
    ├── Nagpuri/
    └── Pandharpuri/
```

## Guidelines

- **Format**: JPG, JPEG, PNG, BMP, or WEBP
- **Quantity**: At least 50–100 images per breed for best results
- **Quality**: Clear photos showing the animal's body and coat
- **Variety**: Different angles (front, side, back) improve generalization
- **Naming**: Any filename is fine; the loader reads the folder name as the label

## Where to Get Images

1. **Google Images** – search for each breed name (e.g., "Gir cattle breed")
2. **Kaggle** – search for "Indian cattle breed dataset"
3. **NDRI / ICAR** – public research image repositories
4. **Own photographs** – if you have access to livestock farms

After adding images, run:

```bash
python train.py
```
