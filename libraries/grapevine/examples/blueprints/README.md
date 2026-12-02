# Grapevine downloadable blueprints
#
# Progressive DigitalOcean starters for Grapevine-only users:
#   01-vpc-and-tag.yaml      Tag + VPC (no droplet cost)
#   02-droplet-in-vpc.yaml   VPC + generated SSH key + small Ubuntu droplet
#   03-web-firewall.yaml     Firewall for an existing droplet (fill placeholders)
#   04-full-web-stack.yaml   One-shot VPC + SSH + droplet + firewall
#
# Prerequisites:
#   export DO_TOKEN=dop_v1_...
#   grape validate -c ./01-vpc-and-tag.yaml
#   grape apply -c ./01-vpc-and-tag.yaml
#
# In 03 and 04, replace REPLACE_WITH_YOUR_IP (and REPLACE_DROPLET_ID in 03).
