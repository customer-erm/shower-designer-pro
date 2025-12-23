<?php
/**
 * Knowledge base for chatbot training
 */

if (!defined('ABSPATH')) exit;

class SDP_Knowledge_Base {
    
    private $table_name;
    
    public function __construct() {
        global $wpdb;
        $this->table_name = $wpdb->prefix . 'sdp_knowledge_base';
    }
    
    public function search($query) {
        global $wpdb;
        
        $query = '%' . $wpdb->esc_like($query) . '%';
        
        return $wpdb->get_results($wpdb->prepare(
            "SELECT * FROM {$this->table_name} 
             WHERE question LIKE %s OR answer LIKE %s OR keywords LIKE %s 
             LIMIT 5",
            $query, $query, $query
        ));
    }
    
    public function get_by_category($category) {
        global $wpdb;
        
        return $wpdb->get_results($wpdb->prepare(
            "SELECT * FROM {$this->table_name} WHERE category = %s",
            $category
        ));
    }
    
    public function get_all() {
        global $wpdb;
        return $wpdb->get_results("SELECT * FROM {$this->table_name} ORDER BY category, id");
    }
    
    public function add($category, $question, $answer, $keywords = '') {
        global $wpdb;
        
        return $wpdb->insert($this->table_name, [
            'category' => $category,
            'question' => $question,
            'answer' => $answer,
            'keywords' => $keywords,
        ]);
    }
    
    public function delete($id) {
        global $wpdb;
        return $wpdb->delete($this->table_name, ['id' => $id]);
    }
    
    public function format_for_prompt() {
        $entries = $this->get_all();
        
        if (empty($entries)) {
            return '';
        }
        
        $formatted = "\n\n## Product Knowledge Base\n\n";
        
        $current_category = '';
        foreach ($entries as $entry) {
            if ($entry->category !== $current_category) {
                $current_category = $entry->category;
                $formatted .= "\n### {$current_category}\n\n";
            }
            $formatted .= "**Q: {$entry->question}**\n{$entry->answer}\n\n";
        }
        
        return $formatted;
    }
}
