/*
  Generated from apps/miamakes/design/miamakes.theme.yaml.
  Do not edit by hand. Run `yarn workspace @citrusworx/miamakes-mobile theme:native`.
*/

export const meta = {
  "id": "miamakes",
  "name": "MiaMakes",
  "selector": "theme=\"miamakes\"",
  "version": 1
} as const;

export const palette = {
  "page": {
    "background": "#ffffff",
    "tint": "#ffffff",
    "deep": "#5b3d83"
  },
  "text": {
    "default": "#2b2b2b",
    "muted": "#4a4a4a",
    "soft": "#6b6b6b",
    "heading": "#1c1c1c",
    "inverse": "#ffffff"
  },
  "accents": {
    "primary": "#e15e5e",
    "primaryStrong": "#d34444",
    "secondary": "#5b3d83",
    "secondaryStrong": "#4a3270",
    "soft": "#efe8f6",
    "tint": "#ffffff",
    "warm": "#8de291",
    "warmSoft": "#e5f8e6",
    "warmTint": "#f4fdf4"
  },
  "surfaces": {
    "default": "#ffffff",
    "muted": "#f7f7f7",
    "strong": "#ffffff",
    "deep": "#5b3d83",
    "border": "#e4e4e4",
    "borderStrong": "#d0d0d0",
    "hero": "#2a211c",
    "cta": "#e15e5e",
    "panel": "#ffffff",
    "shadow": "none",
    "shadowStrong": "none"
  }
} as const;

export const typography = {
  "body": {
    "family": "\"Poppins\"",
    "fallback": "sans-serif",
    "tone": "readable recipe copy"
  },
  "heading": {
    "family": "\"Playfair Display\"",
    "fallback": "Georgia, serif",
    "tone": "banner and card titles"
  }
} as const;

export const namedSurfaces = {
  "mm-topbar": {
    "background": "#d34444",
    "color": "#ffffff",
    "border": "transparent",
    "shadow": "none"
  },
  "mm-tabbar": {
    "background": "#e15e5e",
    "color": "#ffffff",
    "border": "transparent",
    "shadow": "none"
  },
  "mm-welcome": {
    "background": "#5b3d83",
    "color": "#ffffff",
    "border": "transparent",
    "shadow": "none"
  },
  "mm-section": {
    "background": "#5b3d83",
    "color": "#ffffff",
    "border": "transparent",
    "shadow": "none"
  },
  "mm-card": {
    "background": "#ffffff",
    "color": "#1c1c1c",
    "border": "#e6e6e6",
    "shadow": "none"
  },
  "mm-coral": {
    "background": "#e15e5e",
    "color": "#ffffff",
    "border": "transparent",
    "shadow": "none"
  },
  "mm-purple": {
    "background": "#5b3d83",
    "color": "#ffffff",
    "border": "transparent",
    "shadow": "none"
  },
  "mm-green": {
    "background": "#8de291",
    "color": "#ffffff",
    "border": "transparent",
    "shadow": "none"
  },
  "mm-field": {
    "background": "#f2f2f2",
    "color": "#1c1c1c",
    "border": "transparent",
    "shadow": "none"
  },
  "mm-photo-salads": {
    "background": "radial-gradient(circle at 22% 38%, #f4f7ef 0 8%, transparent 9%), radial-gradient(circle at 70% 42%, #e23b3b 0 7%, transparent 8%), radial-gradient(circle at 48% 62%, #7dcea0 0 18%, transparent 19%), linear-gradient(165deg, #214c32 0%, #6ea34a 46%, #e7b15a 78%, #c4553a 100%)",
    "color": "#ffffff",
    "border": "transparent",
    "shadow": "none"
  },
  "mm-photo-entrees": {
    "background": "radial-gradient(circle at 30% 70%, #c9842a 0 22%, transparent 23%), radial-gradient(circle at 72% 40%, #f0d48a 0 16%, transparent 17%), linear-gradient(165deg, #241c18 0%, #6b3a24 42%, #d7a04a 74%, #f3e6cf 100%)",
    "color": "#ffffff",
    "border": "transparent",
    "shadow": "none"
  },
  "mm-photo-appetizers": {
    "background": "radial-gradient(circle at 28% 36%, #8fbf4a 0 14%, transparent 15%), radial-gradient(circle at 74% 58%, #e7d3a1 0 18%, transparent 19%), linear-gradient(165deg, #0e4c56 0%, #1f7a62 48%, #d6a15a 82%, #f4efe4 100%)",
    "color": "#ffffff",
    "border": "transparent",
    "shadow": "none"
  },
  "mm-photo-extra": {
    "background": "linear-gradient(165deg, #5b3d83 0%, #e15e5e 100%)",
    "color": "#ffffff",
    "border": "transparent",
    "shadow": "none"
  }
} as const;

export type BannerSpec = {
  base: { angle: number; stops: { color: string; at: number }[] };
  blobs: { x: number; y: number; size: number; color: string }[];
};

export const bannerArt: Record<string, BannerSpec> = {
  "mm-photo-salads": {
    "base": {
      "angle": 165,
      "stops": [
        {
          "color": "#214c32",
          "at": 0
        },
        {
          "color": "#6ea34a",
          "at": 0.46
        },
        {
          "color": "#e7b15a",
          "at": 0.78
        },
        {
          "color": "#c4553a",
          "at": 1
        }
      ]
    },
    "blobs": [
      {
        "x": 0.22,
        "y": 0.38,
        "size": 0.08,
        "color": "#f4f7ef"
      },
      {
        "x": 0.7,
        "y": 0.42,
        "size": 0.07,
        "color": "#e23b3b"
      },
      {
        "x": 0.48,
        "y": 0.62,
        "size": 0.18,
        "color": "#7dcea0"
      }
    ]
  },
  "mm-photo-entrees": {
    "base": {
      "angle": 165,
      "stops": [
        {
          "color": "#241c18",
          "at": 0
        },
        {
          "color": "#6b3a24",
          "at": 0.42
        },
        {
          "color": "#d7a04a",
          "at": 0.74
        },
        {
          "color": "#f3e6cf",
          "at": 1
        }
      ]
    },
    "blobs": [
      {
        "x": 0.3,
        "y": 0.7,
        "size": 0.22,
        "color": "#c9842a"
      },
      {
        "x": 0.72,
        "y": 0.4,
        "size": 0.16,
        "color": "#f0d48a"
      }
    ]
  },
  "mm-photo-appetizers": {
    "base": {
      "angle": 165,
      "stops": [
        {
          "color": "#0e4c56",
          "at": 0
        },
        {
          "color": "#1f7a62",
          "at": 0.48
        },
        {
          "color": "#d6a15a",
          "at": 0.82
        },
        {
          "color": "#f4efe4",
          "at": 1
        }
      ]
    },
    "blobs": [
      {
        "x": 0.28,
        "y": 0.36,
        "size": 0.14,
        "color": "#8fbf4a"
      },
      {
        "x": 0.74,
        "y": 0.58,
        "size": 0.18,
        "color": "#e7d3a1"
      }
    ]
  },
  "mm-photo-extra": {
    "base": {
      "angle": 165,
      "stops": [
        {
          "color": "#5b3d83",
          "at": 0
        },
        {
          "color": "#e15e5e",
          "at": 1
        }
      ]
    },
    "blobs": []
  }
};
