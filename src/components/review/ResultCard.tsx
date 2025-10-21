import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Badge } from "../ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "../ui/card";
import { useApp } from "../../contexts/AppContext";
import type { AnalysisResult, UploadedImage, Condition } from "../../types";

interface ResultCardProps {
  result: AnalysisResult;
  service: "claude" | "gemini";
  images: UploadedImage[];
}

const conditionOptions: Condition[] = ["New", "Like New", "Good", "Fair"];

export function ResultCard({ result, service, images }: ResultCardProps) {
  const { selectResult } = useApp();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: result.title,
    price: result.price,
    category: result.category,
    condition: result.condition,
    tags: result.tags,
    description: result.description,
  });

  const handleSubmit = () => {
    selectResult(service, formData);
    navigate({ to: "/post" });
  };

  const handleTagRemove = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleTagAdd = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const input = e.currentTarget;
      const newTag = input.value.trim();
      if (newTag && !formData.tags.includes(newTag)) {
        setFormData((prev) => ({
          ...prev,
          tags: [...prev.tags, newTag],
        }));
        input.value = "";
      }
    }
  };

  return (
    <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
      <CardHeader>
        <div className="grid grid-cols-3 gap-2 mb-4">
          {images.slice(0, 3).map((img) => (
            <img
              key={img.id}
              src={img.data}
              alt="Product"
              className="w-full aspect-square object-cover rounded-lg"
            />
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor={`${service}-title`}>Title</Label>
          <Input
            id={`${service}-title`}
            value={formData.title}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, title: e.target.value }))
            }
            className="bg-slate-900 border-slate-600 text-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor={`${service}-price`}>Price</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                $
              </span>
              <Input
                id={`${service}-price`}
                type="number"
                value={formData.price}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    price: Number(e.target.value),
                  }))
                }
                className="bg-slate-900 border-slate-600 text-white pl-7"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${service}-condition`}>Condition</Label>
            <select
              id={`${service}-condition`}
              value={formData.condition}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  condition: e.target.value as Condition,
                }))
              }
              className="w-full h-10 px-3 rounded-md bg-slate-900 border border-slate-600 text-white"
            >
              {conditionOptions.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`${service}-category`}>Category</Label>
          <Input
            id={`${service}-category`}
            value={formData.category}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, category: e.target.value }))
            }
            className="bg-slate-900 border-slate-600 text-white"
          />
        </div>

        <div className="space-y-2">
          <Label>Tags</Label>
          <div className="flex flex-wrap gap-2 mb-2">
            {formData.tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 cursor-pointer"
                onClick={() => handleTagRemove(tag)}
              >
                {tag} ×
              </Badge>
            ))}
          </div>
          <Input
            placeholder="Press Enter to add tag"
            onKeyDown={handleTagAdd}
            className="bg-slate-900 border-slate-600 text-white"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`${service}-description`}>Description</Label>
          <Textarea
            id={`${service}-description`}
            value={formData.description}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, description: e.target.value }))
            }
            rows={6}
            className="bg-slate-900 border-slate-600 text-white resize-none"
          />
        </div>

        {result.confidence && (
          <div className="text-sm text-gray-400">
            Confidence: {(result.confidence * 100).toFixed(0)}%
          </div>
        )}
      </CardContent>

      <CardFooter>
        <Button
          onClick={handleSubmit}
          className="w-full bg-cyan-500 hover:bg-cyan-600"
        >
          Post with {service === "claude" ? "Claude" : "Gemini"} Results
        </Button>
      </CardFooter>
    </Card>
  );
}
