"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Rating } from "@/components/ui/rating";
import { useState } from "react";
import { toast } from "sonner";

const UserReviewsPage = () => {
  const reviews = [
    { id: "1", product: "Wireless Bluetooth Headphones", rating: 5, title: "Amazing quality!", date: "2026-01-15" },
    { id: "2", product: "Smart Watch Pro", rating: 4, title: "Great watch, but battery could be better", date: "2026-02-20" },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">My Reviews</h1>
        <p className="text-muted-foreground">Reviews you&apos;ve written for purchased products</p>
      </div>

      {reviews.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground">No reviews yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">{review.product}</p>
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span key={star} className={`text-sm ${star <= review.rating ? "text-yellow-500" : "text-muted-foreground/30"}`}>★</span>
                        ))}
                      </div>
                      <span className="text-sm text-muted-foreground">{review.date}</span>
                    </div>
                    <p className="text-sm">{review.title}</p>
                  </div>
                  <Button variant="ghost" size="sm">Edit</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserReviewsPage;
