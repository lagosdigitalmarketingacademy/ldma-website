-- Apply only to verified LDMA database before enabling online intake.
-- Preserve existing applications, including historical Ikorodu enquiries.
begin;
alter table public.ldma_training_applications drop constraint if exists ldma_training_applications_programme_id_check;
alter table public.ldma_training_applications add constraint ldma_training_applications_programme_id_check check (programme_id in ('ai-zero','ai','leadership','creator','ai-marketing','ai-productivity','battleship','ai-professionals','god-mode','ai-video','ai-sales','ai-agents','tiktok','ai-automation','mini','ai-planning','ikorodu','ai-business-plus','ai-video-plus','business-god-mode'));
commit;
