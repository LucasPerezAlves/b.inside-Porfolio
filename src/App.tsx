import './App.css'
import { ThemeProvider }        from '@/components/ThemeProvider'
import { CustomCursor }         from '@/components/CustomCursor'
import { OnekoCat }             from '@/components/OnekoCat'
import { Header }               from '@/components/Header'
import { HeroSection }          from '@/components/HeroSection'
import { StatsStrip }           from '@/components/StatsStrip'
import { AboutSection }         from '@/components/AboutSection'
import { PhotoGallery }         from '@/components/ui/gallery'
import { ServicesSection }      from '@/components/ServicesSection'
import { BrandsSection }        from '@/components/BrandsSection'
import { TestimonialsSection }  from '@/components/TestimonialsSection'
import { ContactSection }       from '@/components/ContactSection'

export default function App() {
  return (
    <ThemeProvider>
      <div className="bg-background text-foreground">
        <CustomCursor />
        <OnekoCat />
        <Header />
        <HeroSection />
        <StatsStrip />
        <AboutSection />
        <PhotoGallery />
        <ServicesSection />
        <BrandsSection />
        <TestimonialsSection />
        <ContactSection />
      </div>
    </ThemeProvider>
  )
}
