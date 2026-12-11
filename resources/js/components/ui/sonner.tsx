import { useTheme } from "next-themes"
import { Toaster as Sonner, ToasterProps } from "sonner"
import { useEffect, useState } from "react"
import { useAppearance } from "@/hooks/use-appearance"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()
  const { appearance } = useAppearance()
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr")

  useEffect(() => {
    const updateDir = () => {
      const currentDir = document.documentElement.dir as "ltr" | "rtl"
      setDir(currentDir || "ltr")
    }

    updateDir()

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === "attributes" && mutation.attributeName === "dir") {
          updateDir()
        }
      })
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["dir"],
    })

    return () => observer.disconnect()
  }, [])

  return (
    <Sonner
      // theme={theme as ToasterProps["theme"]}
      theme={appearance as ToasterProps["theme"]}
      className="toaster group"
      dir={dir}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
