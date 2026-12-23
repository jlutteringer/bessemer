import React, { ReactNode } from 'react'
import { Box, Button, Container, Divider, Grid, IconButton, Link, Typography } from '@mui/material'
import GoogleIcon from '@mui/icons-material/Android' // Google Play Placeholder
import AppleIcon from '@mui/icons-material/Apple' // App Store Placeholder
import InstagramIcon from '@mui/icons-material/Instagram'
import FacebookIcon from '@mui/icons-material/Facebook'
import YouTubeIcon from '@mui/icons-material/YouTube'
import TwitterIcon from '@mui/icons-material/Twitter'
import DiscordIcon from '@mui/icons-material/Chat'

export const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'grey.900',
        color: 'grey.300',
        pt: 2,
        pb: 4,
      }}
    >
      {/* Top Notification Banner */}
      <Box
        sx={{
          bgcolor: 'grey.800',
          py: 1,
          textAlign: 'center',
        }}
      >
        <Typography
          variant="body2"
          sx={{
            color: 'grey.300',
          }}
        >
          We have updated our{' '}
          <Link
            color="inherit"
            underline="always"
          >
            terms and conditions
          </Link>
          . Click the link to learn more.
          <Button sx={{ color: 'white', ml: 2 }}>Dismiss</Button>
        </Typography>
      </Box>

      {/* Main Footer Content */}
      <Container maxWidth="lg">
        <Box
          sx={{
            textAlign: 'center',
            mb: 2,
          }}
        >
          <Typography
            variant="h4"
            color="white"
            sx={{
              fontWeight: 'bold',
            }}
          >
            Simulacrum
          </Typography>
        </Box>

        {/* Footer Links */}
        <Grid
          container
          spacing={3}
          sx={{
            justifyContent: 'space-between',
          }}
        >
          <FooterColumn
            title="SUPPORT"
            sm={6}
          >
            <FooterLinks labels={['Help Portal', 'Support Forum', "Don't Sell or Share My Info", 'Cookie Settings']} />
          </FooterColumn>
          <FooterColumn
            title="ABOUT"
            sm={6}
          >
            <FooterLinks labels={['Contact Us', 'Careers', 'Simulacrum']} />
          </FooterColumn>
          <FooterColumn
            title="FIND US ON SOCIAL MEDIA"
            sm={12}
          >
            <Box
              sx={{
                display: 'flex',
                gap: 2,
              }}
            >
              <IconButton color="inherit">
                <DiscordIcon />
              </IconButton>
              <IconButton color="inherit">
                <InstagramIcon />
              </IconButton>
              <IconButton color="inherit">
                <FacebookIcon />
              </IconButton>
              <IconButton color="inherit">
                <YouTubeIcon />
              </IconButton>
              <IconButton color="inherit">
                <TwitterIcon />
              </IconButton>
            </Box>
          </FooterColumn>

          <FooterColumn
            title="DOWNLOAD THE SIMULACRUM APP"
            sm={12}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
              }}
            >
              <Button
                variant="contained"
                startIcon={<GoogleIcon />}
                color="inherit"
              >
                Google Play
              </Button>
              <Button
                variant="contained"
                startIcon={<AppleIcon />}
                color="inherit"
              >
                App Store
              </Button>
            </Box>
          </FooterColumn>
        </Grid>

        {/* Divider */}
        <Divider sx={{ my: 3, borderColor: 'grey.700' }} />

        {/* Copyright and Policies */}
        <Box
          sx={{
            textAlign: 'center',
          }}
        >
          <Typography
            variant="body2"
            sx={{
              color: 'grey.500',
            }}
          >
            © 2026 Simulacrum | All Rights Reserved
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: 'grey.500',
              mt: 1,
            }}
          >
            Simulacrum and all related logos are trademarks of Simulacrum.
          </Typography>
          <Box
            sx={{
              mt: 1,
            }}
          >
            <Link
              href="#"
              color="inherit"
              sx={{ mx: 1 }}
            >
              Privacy Policy
            </Link>
            <Link
              href="#"
              color="inherit"
              sx={{ mx: 1 }}
            >
              Terms of Service
            </Link>
          </Box>
        </Box>
      </Container>
    </Box>
  )
}

const FooterColumn = ({ title, sm, children }: { title: string; sm: number; children: ReactNode }) => {
  return (
    <Grid size={{ xs: 12, sm, md: 3 }}>
      <Typography
        variant="subtitle1"
        color="white"
        sx={{ fontWeight: 'bold', mb: 1 }}
      >
        {title}
      </Typography>
      {children}
    </Grid>
  )
}

const FooterLinks = ({ labels }: { labels: Array<string> }) => {
  return (
    <Typography variant="body2">
      {labels.map((label) => (
        <Link
          key={label}
          href="#"
          color="inherit"
          sx={{ display: 'block' }}
        >
          {label}
        </Link>
      ))}
    </Typography>
  )
}
