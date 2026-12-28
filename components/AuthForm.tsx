"use client";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { auth } from "@/firebase/client";
import { signIn, signUp } from "@/lib/actions/auth.action";
import { uploadAvatarToStorage } from "@/lib/imgbbStorage"; // Using ImgBB free image hosting
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import FormField from "./FormField";

// Helper function to convert a file to base64 for preview
const convertFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

const authFormSchema = (type: FormType) => {
  return z.object({
    name: type == "sign-up" ? z.string().min(3) : z.string().optional(),
    email: z.string().email(),
    password: z.string().min(3),
  });
};
const AuthForm = ({ type }: { type: FormType }) => {
  const route = useRouter();
  const formSchema = authFormSchema(type);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });
  const isSignIn = type === "sign-in";

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isProcessingAvatar, setIsProcessingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      try {
        // Just convert to base64 for preview - we'll upload to ImgBB on submit
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64Preview = e.target?.result as string;
          setAvatarPreview(base64Preview);
        };
        reader.readAsDataURL(file);
      } catch (error) {
        toast.error("Failed to preview avatar");
      }
    }
  };

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      if (type == "sign-up") {
        const { name, email, password } = values;
        const userCredentials = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

        let avatarUrl = "/user-avatar.png"; // Default avatar

        // Upload avatar to ImgBB if provided
        if (avatarFile) {
          try {
            // Show loading toast
            const loadingToast = toast.loading("Uploading avatar...");
            setIsProcessingAvatar(true);

            // Upload to ImgBB (free image hosting)
            const imageUrl = await uploadAvatarToStorage(
              avatarFile,
              userCredentials.user.uid
            );

            // Update toast
            toast.dismiss(loadingToast);
            toast.success("Avatar uploaded successfully");
            setIsProcessingAvatar(false);

            avatarUrl = imageUrl; // Store the image URL
          } catch (error) {
            toast.error("Failed to upload avatar, using default");
            setIsProcessingAvatar(false);
          }
        }

        console.log(
          "Sending avatar to server, type:",
          avatarUrl.startsWith("data:") ? "base64" : "URL/default",
          "length:",
          avatarUrl.length
        );

        const result = await signUp({
          uid: userCredentials.user.uid,
          name: name!,
          email,
          password,
          avatarUrl,
        });

        if (!result?.success) {
          toast.error(result?.message);
          return;
        }
        toast.success("Created Account Successfully. Please Sign In");
        route.push("/sign-in");
      } else {
        const { email, password } = values;
        const userCredentials = await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

        const idToken = await userCredentials.user.getIdToken(true);
        console.log(idToken);

        if (!idToken) {
          toast.error("Sign in failed");
          return;
        }
        await signIn({
          email,
          idToken,
        });
        toast.success("Signed In Successfully");
        route.push("/");
      }
    } catch (error) {
      console.log(error);
      toast.error(`There was an error ${error}`);
    }
  }
  return (
    <div className="card-border lg:min-w-[566px]">
      <div className="flex flex-col gap-6 card py-14 px-10">
        <div className="flex flex-row gap-2 justify-center">
          <Image src="./logo.svg" alt="logo" height={32} width={38} />
          <h2 className="text-primary-100">JobPrep</h2>
        </div>
        <h3>Practice for Interviews with AI</h3>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="w-full space-y-6 mt-4 form"
          >
            {!isSignIn && (
              <>
                <div className="flex flex-col items-center mb-4">
                  <div
                    className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-[#FDD935] mb-2 cursor-pointer"
                    onClick={() =>
                      !isProcessingAvatar && fileInputRef.current?.click()
                    }
                  >
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt="Profile Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Image
                        src="/user-avatar.png"
                        alt="Profile Avatar"
                        fill
                        className="object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <span className="text-white text-xs">
                        {isProcessingAvatar ? "Processing..." : "Change Avatar"}
                      </span>
                    </div>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleAvatarChange}
                    accept="image/*"
                    className="hidden"
                    disabled={isProcessingAvatar}
                  />
                  <span className="text-sm text-gray-400">
                    {isProcessingAvatar
                      ? "Processing avatar..."
                      : avatarPreview
                      ? "Avatar ready to upload"
                      : "Click to upload avatar (optional)"}
                  </span>
                </div>
                <FormField
                  control={form.control}
                  name="name"
                  label="Name"
                  placeholder="Your Name"
                />
              </>
            )}
            <FormField
              control={form.control}
              name="email"
              label="Email"
              placeholder="Enter your Email"
              type="email"
            />
            <FormField
              control={form.control}
              name="password"
              label="Password"
              placeholder="Enter your password"
              type="password"
            />
            <Button className="btn" type="submit">
              {isSignIn ? "Sign In" : "Create an Account"}
            </Button>
          </form>
        </Form>
        <p className="text-center text-white text-sm">
          {isSignIn ? "No Account?" : "Have account already?"}
          <Link
            className="text-user-primary text-[#FDD935] font-bold ml-1"
            href={!isSignIn ? "./sign-in" : "./sign-up"}
          >
            {isSignIn ? "Sign Up" : "Sign In"}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default AuthForm;
