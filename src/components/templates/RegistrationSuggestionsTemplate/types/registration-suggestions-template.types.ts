import type { getRegistrationActivityOptions } from "@/features/registrations/queries/get-activity-registrations";
import type { RegistrationSuggestionFilters, RegistrationSuggestionPage } from "@/features/registrations/types/registration-suggestion.types";

export interface RegistrationSuggestionsTemplateProps {
  activities: Awaited<ReturnType<typeof getRegistrationActivityOptions>>;
  data: RegistrationSuggestionPage;
  filters: RegistrationSuggestionFilters;
}
